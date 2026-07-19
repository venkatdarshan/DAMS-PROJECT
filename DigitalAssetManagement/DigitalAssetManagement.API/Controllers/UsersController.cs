using System.Threading.Tasks;
using System.Security.Claims;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        // GET: api/users
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllUsers([FromQuery] string? search, [FromQuery] string? role, [FromQuery] bool? isActive)
        {
            var users = await _userService.GetAllUsersAsync(search, role, isActive);
            return Ok(new
            {
                success = true,
                message = "Users retrieved successfully.",
                data = users
            });
        }

        // GET: api/users/stats
        [HttpGet("stats")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetUserStats()
        {
            var stats = await _userService.GetUserStatsAsync();
            return Ok(new
            {
                success = true,
                message = "User statistics retrieved successfully.",
                data = stats
            });
        }

        // GET: api/users/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserById(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int loggedInUserId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            if (roleName != "Admin" && loggedInUserId != id)
            {
                return Forbid();
            }

            var user = await _userService.GetUserByIdAsync(id);
            if (user == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "User not found."
                });
            }
            return Ok(new
            {
                success = true,
                message = "User retrieved successfully.",
                data = user
            });
        }

        // POST: api/users
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateUser([FromBody] CreateUserDto dto)
        {
            var user = await _userService.CreateUserAsync(dto);
            if (user == null)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Email or Username already exists."
                });
            }
            return Ok(new
            {
                success = true,
                message = "User created successfully.",
                data = user
            });
        }

        // PUT: api/users/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int loggedInUserId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            if (roleName != "Admin" && loggedInUserId != id)
            {
                return Forbid();
            }

            if (roleName != "Admin")
            {
                // Force user role and status to remain unchanged
                var existingUser = await _userService.GetUserByIdAsync(id);
                if (existingUser != null)
                {
                    dto.Role = existingUser.Role;
                    dto.IsActive = existingUser.IsActive;
                }
            }

            var user = await _userService.UpdateUserAsync(id, dto);
            if (user == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "User not found or email/username conflict."
                });
            }
            return Ok(new
            {
                success = true,
                message = "User updated successfully.",
                data = user
            });
        }

        // DELETE: api/users/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var adminUserIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (adminUserIdClaim == null)
                return Unauthorized();

            int adminUserId = int.Parse(adminUserIdClaim.Value);

            // Prevent self-deletion
            if (id == adminUserId)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "You cannot delete your own Administrator account."
                });
            }

            var deleted = await _userService.DeleteUserAsync(id, adminUserId);
            if (!deleted)
            {
                return NotFound(new
                {
                    success = false,
                    message = "User not found."
                });
            }
            return Ok(new
            {
                success = true,
                message = "User deleted successfully."
            });
        }

        // POST: api/users/{id}/reset-password
        [HttpPost("{id}/reset-password")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ResetPassword(int id, [FromBody] ResetUserPasswordDto dto)
        {
            var result = await _userService.ResetPasswordAsync(id, dto.NewPassword);
            if (!result)
            {
                return NotFound(new
                {
                    success = false,
                    message = "User not found."
                });
            }
            return Ok(new
            {
                success = true,
                message = "User password reset successfully."
            });
        }

        // GET: api/users/roles
        [HttpGet("roles")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetRoles()
        {
            var roles = await _userService.GetRolesAsync();
            return Ok(new
            {
                success = true,
                message = "Roles retrieved successfully.",
                data = roles
            });
        }
    }
}