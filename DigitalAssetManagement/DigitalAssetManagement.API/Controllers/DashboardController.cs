using DigitalAssetManagement.API.Services;
using DigitalAssetManagement.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;
        private readonly ApplicationDbContext _context;

        public DashboardController(IDashboardService dashboardService, ApplicationDbContext context)
        {
            _dashboardService = dashboardService;
            _context = context;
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
            
            try
            {
                var usersList = await _context.Users.Select(u => $"{u.UserId}:{u.FullName}:{u.Email}").ToListAsync();
                var assetsList = await _context.Assets.Select(a => $"{a.AssetId}:User{a.UserId}:{a.Title}").ToListAsync();
                Console.WriteLine($"[DEBUG-DAMS] LoggedInUserId: {userId}");
                Console.WriteLine($"[DEBUG-DAMS] Users in DB: {string.Join(" | ", usersList)}");
                Console.WriteLine($"[DEBUG-DAMS] Assets in DB: {string.Join(" | ", assetsList)}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[DEBUG-DAMS] Log error: {ex.Message}");
            }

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

        [HttpGet("ai-analytics")]
        public async Task<IActionResult> GetAiAnalytics()
        {
            // Total AI Generated Tags
            var totalAiGeneratedTags = await _context.AssetTags
                .CountAsync(at => at.IsAiGenerated);

            // Most Used AI Tags
            var mostUsedAiTags = await _context.AssetTags
                .Include(at => at.Tag)
                .Where(at => at.IsAiGenerated)
                .GroupBy(at => at.Tag.TagName)
                .Select(g => new
                {
                    tag = g.Key,
                    count = g.Count()
                })
                .OrderByDescending(x => x.count)
                .Take(5)
                .ToListAsync();

            // Recent AI Tagged Assets
            var recentAiTaggedAssets = await _context.AssetTags
                .Include(at => at.Asset)
                .Where(at => at.IsAiGenerated)
                .GroupBy(at => at.AssetId)
                .Select(g => g.First().Asset)
                .OrderByDescending(a => a.UploadedAt)
                .Take(5)
                .Select(a => new
                {
                    assetId = a.AssetId,
                    title = a.Title,
                    fileName = a.FileName,
                    fileType = a.FileType,
                    uploadedAt = a.UploadedAt
                })
                .ToListAsync();

            // AI Processing Success Rate
            var succeeded = await _context.ActivityLogs.CountAsync(log => log.Action == "AI Tags Generated");
            var failed = await _context.ActivityLogs.CountAsync(log => log.Action == "AI Tag Generation Failed");
            
            double successRate = 100.0;
            if (succeeded + failed > 0)
            {
                successRate = Math.Round(((double)succeeded / (succeeded + failed)) * 100, 1);
            }

            return Ok(new
            {
                totalAiGeneratedTags,
                mostUsedAiTags,
                recentAiTaggedAssets,
                aiProcessingSuccessRate = successRate
            });
        }
    }
}