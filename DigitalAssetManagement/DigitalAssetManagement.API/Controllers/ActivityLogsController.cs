using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ActivityLogsController : ControllerBase
    {
        private readonly IActivityLogService _activityLogService;

        public ActivityLogsController(IActivityLogService activityLogService)
        {
            _activityLogService = activityLogService;
        }

        private (int UserId, string Role) GetUserClaims()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(System.Security.Claims.ClaimTypes.Role);

            int userId = userIdClaim != null ? int.Parse(userIdClaim.Value) : 0;
            string role = roleClaim != null ? roleClaim.Value : "User";

            return (userId, role);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var (userId, role) = GetUserClaims();
            if (role == "Admin")
            {
                var logs = await _activityLogService.GetAllAsync();
                return Ok(logs);
            }
            else
            {
                var logs = await _activityLogService.GetByUserAsync(userId);
                return Ok(logs);
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var log = await _activityLogService.GetByIdAsync(id);

            if (log == null)
                return NotFound();

            return Ok(log);
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateActivityLogDto dto)
        {
            var result = await _activityLogService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = result.ActivityLogId }, result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _activityLogService.DeleteAsync(id);

            if (!deleted)
                return NotFound();

            return NoContent();
        }
    }
}