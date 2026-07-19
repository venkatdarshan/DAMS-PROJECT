using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        private (int UserId, string Role) GetUserClaims()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(System.Security.Claims.ClaimTypes.Role);

            int userId = userIdClaim != null ? int.Parse(userIdClaim.Value) : 0;
            string role = roleClaim != null ? roleClaim.Value : "User";

            return (userId, role);
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var (userId, role) = GetUserClaims();
            var result = await _dashboardService.GetSummaryAsync(userId, role);
            return Ok(result);
        }

        [HttpGet("category-chart")]
        public async Task<IActionResult> GetCategoryChart()
        {
            var (userId, role) = GetUserClaims();
            var result = await _dashboardService.GetAssetsByCategoryAsync(userId, role);
            return Ok(result);
        }

        [HttpGet("filetype-chart")]
        public async Task<IActionResult> GetFileTypeChart()
        {
            var (userId, role) = GetUserClaims();
            var result = await _dashboardService.GetAssetsByFileTypeAsync(userId, role);
            return Ok(result);
        }

        [HttpGet("monthly-uploads")]
        public async Task<IActionResult> GetMonthlyUploads()
        {
            var (userId, role) = GetUserClaims();
            var result = await _dashboardService.GetMonthlyUploadsAsync(userId, role);
            return Ok(result);
        }

        [HttpGet("storage")]
        public async Task<IActionResult> GetStorage()
        {
            var (userId, role) = GetUserClaims();
            var result = await _dashboardService.GetStorageUsageAsync(userId, role);
            return Ok(result);
        }

        [HttpGet("recent-assets")]
        public async Task<IActionResult> GetRecentAssets()
        {
            var (userId, role) = GetUserClaims();
            var result = await _dashboardService.GetRecentAssetsAsync(userId, role);
            return Ok(result);
        }

        [HttpGet("favorites")]
        public async Task<IActionResult> GetDashboardFavorites()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var result = await _dashboardService.GetDashboardFavoritesAsync(userId);
            return Ok(result);
        }
    }
}