using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AssetDownloadsController : ControllerBase
    {
        private readonly IAssetDownloadService _downloadService;

        public AssetDownloadsController(IAssetDownloadService downloadService)
        {
            _downloadService = downloadService;
        }

        private int? GetUserId()
        {
            var claim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return string.IsNullOrEmpty(claim) ? null : int.Parse(claim);
        }

        // GET: api/AssetDownloads
        // Returns all download records (admin view)
        [HttpGet]
        public async Task<IActionResult> GetAllDownloads()
        {
            var downloads = await _downloadService.GetAllDownloadsAsync();
            return Ok(new
            {
                success = true,
                message = "Downloads retrieved successfully.",
                data = downloads
            });
        }

        // GET: api/AssetDownloads/my
        // Returns only the current user's downloads
        [HttpGet("my")]
        public async Task<IActionResult> GetMyDownloads()
        {
            var userId = GetUserId();
            if (userId == null)
                return Unauthorized(new { success = false, message = "Invalid token." });

            var downloads = await _downloadService.GetDownloadsByUserAsync(userId.Value);
            return Ok(new
            {
                success = true,
                message = "Your downloads retrieved successfully.",
                data = downloads
            });
        }

        // GET: api/AssetDownloads/asset/{assetId}
        // Returns downloads for a specific asset
        [HttpGet("asset/{assetId}")]
        public async Task<IActionResult> GetDownloadsByAsset(int assetId)
        {
            var downloads = await _downloadService.GetDownloadsByAssetAsync(assetId);
            return Ok(new
            {
                success = true,
                message = "Asset downloads retrieved successfully.",
                data = downloads
            });
        }

        // GET: api/AssetDownloads/user/{userId}
        // Returns downloads for a specific user
        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetDownloadsByUser(int userId)
        {
            var downloads = await _downloadService.GetDownloadsByUserAsync(userId);
            return Ok(new
            {
                success = true,
                message = "User downloads retrieved successfully.",
                data = downloads
            });
        }

        // POST: api/AssetDownloads/{assetId}
        // Records a download event for the current user
        [HttpPost("{assetId}")]
        public async Task<IActionResult> RecordDownload(int assetId)
        {
            var userId = GetUserId();
            if (userId == null)
                return Unauthorized(new { success = false, message = "Invalid token." });

            // Capture the requester's IP address
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();

            try
            {
                var download = await _downloadService.DownloadAssetAsync(
                    assetId, userId.Value, ipAddress);

                return Ok(new
                {
                    success = true,
                    message = "Download recorded successfully.",
                    data = download
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }
    }
}
