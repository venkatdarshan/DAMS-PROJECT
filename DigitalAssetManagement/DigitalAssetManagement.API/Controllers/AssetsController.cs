using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.DTOs.Favorites;
using DigitalAssetManagement.API.Services;
using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.Interfaces;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Hosting;
using System.IO;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AssetsController : ControllerBase
    {
        private readonly IAssetService _assetService;
        private readonly ApplicationDbContext _context;
        private readonly IFavoriteService _favoriteService;
        private readonly IAssetShareService _assetShareService;
        private readonly IAssetVersionService _assetVersionService;
        private readonly IWebHostEnvironment _environment;

        public AssetsController(
            IAssetService assetService,
            ApplicationDbContext context,
            IFavoriteService favoriteService,
            IAssetShareService assetShareService,
            IAssetVersionService assetVersionService,
            IWebHostEnvironment environment)
        {
            _assetService = assetService;
            _context = context;
            _favoriteService = favoriteService;
            _assetShareService = assetShareService;
            _assetVersionService = assetVersionService;
            _environment = environment;
        }

        // GET: api/assets
        [HttpGet]
        public async Task<IActionResult> GetAllAssets()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            var assets = await _assetService.GetAllAssetsAsync(userId, roleName);
            return Ok(assets);
        }

        // GET: api/assets/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetAssetById(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            var asset = await _assetService.GetAssetById(id, userId, roleName);

            if (asset == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Asset not found."
                });
            }

            return Ok(asset);
        }

        // POST: api/assets
        [HttpPost]
        public async Task<IActionResult> CreateAsset(
            [FromForm] CreateAssetDto createAssetDto,
            IFormFile file)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            var asset = await _assetService.CreateAssetAsync(
                createAssetDto,
                file,
                userId
            );

            return CreatedAtAction(
                nameof(GetAssetById),
                new { id = asset.AssetId },
                asset
            );
        }

        // PUT: api/assets/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAsset(
            int id,
            UpdateAssetDto updateAssetDto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            try
            {
                var result = await _assetService.UpdateAssetAsync(
                    id,
                    updateAssetDto,
                    userId,
                    roleName
                );

                if (!result)
                    return NotFound(new
                    {
                        message = "Asset not found."
                    });

                return Ok(new
                {
                    success = true,
                    message = "Asset updated successfully."
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid();
            }
        }

        // DELETE: api/assets/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAsset(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            try
            {
                var result = await _assetService.DeleteAssetAsync(id, userId, roleName);

                if (!result)
                    return NotFound(new
                    {
                        message = "Asset not found."
                    });

                return Ok(new
                {
                    success = true,
                    message = "Asset deleted successfully."
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // POST: api/assets/search
        [HttpPost("search")]
        public async Task<IActionResult> SearchAssets(
            [FromBody] SearchAssetDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            var assets = await _assetService.SearchAssetsAsync(dto, userId, roleName);

            return Ok(new
            {
                success = true,
                message = "Assets retrieved successfully.",
                count = assets.Count(),
                data = assets
            });
        }

        // GET: api/assets/{id}/download
        [HttpGet("{id}/download")]
        public async Task<IActionResult> DownloadAsset(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            try
            {
                var result = await _assetService.DownloadAssetAsync(
                    id,
                    userId,
                    roleName
                );

                if (result == null)
                    return NotFound(new
                    {
                        message = "File not found."
                    });

                // Create Download History
                var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1";
                var download = new AssetDownload
                {
                    AssetId = id,
                    UserId = userId,
                    DownloadedAt = DateTime.UtcNow,
                    IPAddress = ip
                };
                _context.AssetDownloads.Add(download);

                // Create Activity Log: Downloaded Asset
                var log = new ActivityLog
                {
                    UserId = userId,
                    Action = "Downloaded Asset",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(log);

                await _context.SaveChangesAsync();

                return File(
                    result.Value.FileBytes,
                    result.Value.ContentType,
                    result.Value.FileName
                );
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // GET: api/assets/{id}/preview
        [HttpGet("{id}/preview")]
        public async Task<IActionResult> PreviewAsset(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            try
            {
                var result = await _assetService.PreviewAssetAsync(
                    id,
                    userId,
                    roleName
                );

                if (result == null)
                    return NotFound(new
                    {
                        message = "Preview not found."
                    });

                var asset = await _context.Assets.FindAsync(id);
                if (asset != null)
                {
                    string safeFileName = Uri.EscapeDataString(asset.FileName);
                    Response.Headers.Append("Content-Disposition", $"inline; filename=\"{asset.FileName.Replace("\"", "'")}\"; filename*=UTF-8''{safeFileName}");
                }

                return File(
                    result.Value.FileBytes,
                    result.Value.ContentType
                );
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // GET: api/assets/{id}/open
        [HttpGet("{id}/open")]
        public async Task<IActionResult> OpenAsset(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            try
            {
                var result = await _assetService.PreviewAssetAsync(
                    id,
                    userId,
                    roleName
                );

                if (result == null)
                    return NotFound(new
                    {
                        message = "File not found."
                    });

                var asset = await _context.Assets.FindAsync(id);
                if (asset != null)
                {
                    string safeFileName = Uri.EscapeDataString(asset.FileName);
                    Response.Headers.Append("Content-Disposition", $"inline; filename=\"{asset.FileName.Replace("\"", "'")}\"; filename*=UTF-8''{safeFileName}");
                }

                // Create Activity Log: Opened Asset
                var log = new ActivityLog
                {
                    UserId = userId,
                    Action = "Opened Asset",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(log);

                await _context.SaveChangesAsync();

                return File(
                    result.Value.FileBytes,
                    result.Value.ContentType
                );
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // POST: api/assets/{id}/favorite
        [HttpPost("{id}/favorite")]
        public async Task<IActionResult> FavoriteAsset(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            try
            {
                var result = await _favoriteService.AddFavoriteAsync(userId, new CreateFavoriteDto { AssetId = id });
                return Ok(new
                {
                    success = true,
                    message = "Asset added to favorites successfully.",
                    data = result
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // DELETE: api/assets/{id}/favorite
        [HttpDelete("{id}/favorite")]
        public async Task<IActionResult> UnfavoriteAsset(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            var success = await _favoriteService.RemoveFavoriteAsync(userId, id);
            if (!success)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Favorite not found."
                });
            }

            return Ok(new
            {
                success = true,
                message = "Asset removed from favorites successfully."
            });
        }

        // GET: api/assets/{id}/downloads
        [HttpGet("{id}/downloads")]
        public async Task<IActionResult> GetAssetDownloads(int id)
        {
            var downloads = await _context.AssetDownloads
                .Include(d => d.Asset)
                .Include(d => d.User)
                .Where(d => d.AssetId == id)
                .OrderByDescending(d => d.DownloadedAt)
                .Select(d => new AssetDownloadDto
                {
                    DownloadId = d.DownloadId,
                    AssetId = d.AssetId,
                    AssetTitle = d.Asset != null ? d.Asset.Title : "",
                    UserId = d.UserId,
                    UserName = d.User != null ? d.User.Username : "Unknown",
                    DownloadedAt = d.DownloadedAt,
                    IPAddress = d.IPAddress
                })
                .ToListAsync();

            return Ok(new
            {
                success = true,
                message = "Downloads history retrieved successfully.",
                data = downloads
            });
        }

        // POST: api/assets/{id}/share
        [HttpPost("{id}/share")]
        public async Task<IActionResult> ShareAsset(int id, [FromBody] CreateAssetShareDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized();

            var userId = int.Parse(userIdClaim);
            dto.AssetId = id;

            var result = await _assetShareService.ShareAssetAsync(userId, dto);
            return Ok(new
            {
                success = true,
                message = "Asset shared successfully.",
                data = result
            });
        }

        // POST: api/assets/{id}/version
        [HttpPost("{id}/version")]
        public async Task<IActionResult> UploadAssetVersion(int id, IFormFile file)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            try
            {
                var asset = await _context.Assets.FindAsync(id);
                if (asset == null)
                    return NotFound("Asset not found.");

                var webRootPath = _environment.WebRootPath;
                if (string.IsNullOrEmpty(webRootPath))
                    webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");

                var uploadsFolder = Path.Combine(webRootPath, "uploads");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var uniqueFileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                var physicalPath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(physicalPath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                var latestVersionNum = await _context.AssetVersions
                    .Where(v => v.AssetId == id)
                    .OrderByDescending(v => v.VersionNumber)
                    .Select(v => v.VersionNumber)
                    .FirstOrDefaultAsync();

                int nextVersionNum = latestVersionNum == 0 ? 1 : latestVersionNum + 1;

                if (latestVersionNum == 0)
                {
                    _context.AssetVersions.Add(new AssetVersion
                    {
                        AssetId = id,
                        VersionNumber = 1,
                        FileName = asset.FileName,
                        FilePath = asset.FilePath,
                        FileSize = asset.FileSize,
                        UserId = asset.UserId,
                        CreatedAt = asset.UploadedAt
                    });
                    nextVersionNum = 2;
                }

                var version = new AssetVersion
                {
                    AssetId = id,
                    VersionNumber = nextVersionNum,
                    FileName = file.FileName,
                    FilePath = "/uploads/" + uniqueFileName,
                    FileSize = file.Length,
                    UserId = userId,
                    CreatedAt = DateTime.UtcNow
                };
                _context.AssetVersions.Add(version);

                asset.FilePath = "/uploads/" + uniqueFileName;
                asset.FileName = file.FileName;
                asset.FileSize = file.Length;
                asset.FileType = file.ContentType;
                asset.UploadedAt = DateTime.UtcNow;

                var log = new ActivityLog
                {
                    UserId = userId,
                    Action = "Uploaded Version",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(log);

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "New version uploaded successfully.",
                    data = version
                });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}