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
        private readonly IAiTagService _aiTagService;
        private readonly ISemanticSearchService _semanticSearchService;

        public AssetsController(
            IAssetService assetService,
            ApplicationDbContext context,
            IFavoriteService favoriteService,
            IAssetShareService assetShareService,
            IAssetVersionService assetVersionService,
            IWebHostEnvironment environment,
            IAiTagService aiTagService,
            ISemanticSearchService semanticSearchService)
        {
            _assetService = assetService;
            _context = context;
            _favoriteService = favoriteService;
            _assetShareService = assetShareService;
            _assetVersionService = assetVersionService;
            _environment = environment;
            _aiTagService = aiTagService;
            _semanticSearchService = semanticSearchService;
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

        // GET: api/assets/search
        [HttpGet("search")]
        public async Task<IActionResult> SearchAssets(
            [FromQuery] SearchAssetDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            try
            {
                var searchResult = await _assetService.SearchAssetsAsync(dto, userId, roleName);

                return Ok(new
                {
                    success = true,
                    message = "Assets retrieved successfully.",
                    items = searchResult.Items,
                    data = searchResult.Items, // backward compatibility
                    totalCount = searchResult.TotalCount,
                    page = searchResult.Page,
                    pageSize = searchResult.PageSize,
                    totalPages = searchResult.TotalPages,
                    hasNextPage = searchResult.HasNextPage,
                    hasPreviousPage = searchResult.HasPreviousPage
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Search operation failed: {ex.Message}"
                });
            }
        }

        // POST: api/assets/reindex
        [HttpPost("reindex")]
        public async Task<IActionResult> ReindexEmbeddings()
        {
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            if (roleName != "Admin")
            {
                return Forbid();
            }

            try
            {
                await _semanticSearchService.ReindexAllAssetsAsync();
                return Ok(new
                {
                    success = true,
                    message = "Asset vector embeddings reindexed successfully."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Reindexing failed: {ex.Message}"
                });
            }
        }

        // GET: api/assets/autocomplete
        [HttpGet("autocomplete")]
        public async Task<IActionResult> GetAutocompleteSuggestions([FromQuery] string q)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            var suggestions = await _assetService.GetAutocompleteSuggestionsAsync(q ?? string.Empty, userId, roleName);

            return Ok(suggestions);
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
                string contentType = result.Value.ContentType;

                if (asset != null)
                {
                    Response.Headers["Content-Disposition"] = "inline";
                    var provider = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
                    if (provider.TryGetContentType(asset.FileName, out var resolvedContentType))
                    {
                        contentType = resolvedContentType;
                    }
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
                    contentType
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

                // Create a notification for the asset owner
                var notification = new Notification
                {
                    UserId = asset.UserId,
                    Message = $"A new version was uploaded for asset '{asset.Title}'.",
                    Type = "System",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Notifications.Add(notification);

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

        // POST: api/assets/{id}/generate-tags
        [HttpPost("{id}/generate-tags")]
        public async Task<IActionResult> GenerateTags(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) return Unauthorized();
            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            var asset = await _context.Assets.FindAsync(id);
            if (asset == null) return NotFound("Asset not found.");

            // Security check
            if (roleName != "Admin" && asset.UserId != userId)
            {
                return Forbid("You do not have permission to manage this asset's tags.");
            }

            // Log attempt
            var attemptLog = new ActivityLog
            {
                UserId = userId,
                Action = "AI Tag Generation Attempt",
                EntityName = "Asset",
                EntityId = id,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(attemptLog);
            await _context.SaveChangesAsync();

            try
            {
                var webRootPath = _environment.WebRootPath;
                if (string.IsNullOrEmpty(webRootPath))
                    webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");

                var physicalPath = Path.Combine(webRootPath, asset.FilePath.TrimStart('/'));
                if (!System.IO.File.Exists(physicalPath))
                {
                    return BadRequest("Asset file does not exist on disk.");
                }

                byte[] fileBytes = await System.IO.File.ReadAllBytesAsync(physicalPath);

                // Call Service
                var tagNames = await _aiTagService.GenerateTagsAsync(id, fileBytes, asset.FileName, asset.FileType);

                // Add to Tags & AssetTags
                var generatedList = new List<object>();
                foreach (var name in tagNames)
                {
                    var cleanName = name.Trim().ToLower();
                    if (string.IsNullOrEmpty(cleanName)) continue;

                    var tag = await _context.Tags.FirstOrDefaultAsync(t => t.TagName.ToLower() == cleanName);
                    if (tag == null)
                    {
                        tag = new Tag { TagName = cleanName, CreatedAt = DateTime.UtcNow };
                        _context.Tags.Add(tag);
                        await _context.SaveChangesAsync();
                    }

                    // Check if association already exists
                    var assetTag = await _context.AssetTags.FirstOrDefaultAsync(at => at.AssetId == id && at.TagId == tag.TagId);
                    if (assetTag == null)
                    {
                        assetTag = new AssetTag
                        {
                            AssetId = id,
                            TagId = tag.TagId,
                            IsAiGenerated = true
                        };
                        _context.AssetTags.Add(assetTag);
                    }
                    else
                    {
                        assetTag.IsAiGenerated = true; // Mark as AI generated if suggested by AI
                    }

                    generatedList.Add(new { tagId = tag.TagId, tagName = tag.TagName, isAiGenerated = true });
                }

                // Log Success
                var successLog = new ActivityLog
                {
                    UserId = userId,
                    Action = "AI Tags Generated",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(successLog);

                // Create a notification
                var notification = new Notification
                {
                    UserId = userId,
                    Message = $"AI successfully generated {generatedList.Count} tags for asset '{asset.Title}'.",
                    Type = "System",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Notifications.Add(notification);

                await _context.SaveChangesAsync();

                return Ok(generatedList);
            }
            catch (Exception ex)
            {
                // Log Failure
                var failLog = new ActivityLog
                {
                    UserId = userId,
                    Action = "AI Tag Generation Failed",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(failLog);
                await _context.SaveChangesAsync();

                return StatusCode(500, $"AI tag generation failed: {ex.Message}");
            }
        }

        // GET: api/assets/{id}/tags
        [HttpGet("{id}/tags")]
        public async Task<IActionResult> GetAssetTags(int id)
        {
            var asset = await _context.Assets.FindAsync(id);
            if (asset == null) return NotFound("Asset not found.");

            var tags = await _context.AssetTags
                .Include(at => at.Tag)
                .Where(at => at.AssetId == id)
                .Select(at => new
                {
                    tagId = at.TagId,
                    tagName = at.Tag.TagName,
                    isAiGenerated = at.IsAiGenerated
                })
                .ToListAsync();

            return Ok(tags);
        }

        // PUT: api/assets/{id}/tags
        [HttpPut("{id}/tags")]
        public async Task<IActionResult> UpdateAssetTags(int id, [FromBody] SaveAssetTagsDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) return Unauthorized();
            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            var asset = await _context.Assets.FindAsync(id);
            if (asset == null) return NotFound("Asset not found.");

            if (roleName != "Admin" && asset.UserId != userId)
            {
                return Forbid("You do not have permission to manage this asset's tags.");
            }

            // Load existing tags for logging comparisons
            var existingAssetTags = await _context.AssetTags
                .Include(at => at.Tag)
                .Where(at => at.AssetId == id)
                .ToListAsync();

            var existingManualTags = existingAssetTags.Where(at => !at.IsAiGenerated).Select(at => at.Tag.TagName.ToLower()).ToList();
            var existingAiTags = existingAssetTags.Where(at => at.IsAiGenerated).Select(at => at.Tag.TagName.ToLower()).ToList();

            // Clear existing tags
            _context.AssetTags.RemoveRange(existingAssetTags);
            await _context.SaveChangesAsync();

            // Save new tags
            var finalTags = new List<object>();

            // Process AI Tags
            var newAiTags = dto.AiTags.Select(t => t.Trim().ToLower()).Distinct().ToList();
            foreach (var tagName in newAiTags)
            {
                if (string.IsNullOrEmpty(tagName)) continue;
                var tag = await _context.Tags.FirstOrDefaultAsync(t => t.TagName.ToLower() == tagName);
                if (tag == null)
                {
                    tag = new Tag { TagName = tagName, CreatedAt = DateTime.UtcNow };
                    _context.Tags.Add(tag);
                    await _context.SaveChangesAsync();
                }

                _context.AssetTags.Add(new AssetTag
                {
                    AssetId = id,
                    TagId = tag.TagId,
                    IsAiGenerated = true
                });

                finalTags.Add(new { tagId = tag.TagId, tagName = tag.TagName, isAiGenerated = true });
            }

            // Process Manual Tags
            var newManualTags = dto.Tags.Select(t => t.Trim().ToLower()).Distinct().ToList();
            foreach (var tagName in newManualTags)
            {
                if (string.IsNullOrEmpty(tagName)) continue;
                var tag = await _context.Tags.FirstOrDefaultAsync(t => t.TagName.ToLower() == tagName);
                if (tag == null)
                {
                    tag = new Tag { TagName = tagName, CreatedAt = DateTime.UtcNow };
                    _context.Tags.Add(tag);
                    await _context.SaveChangesAsync();
                }

                _context.AssetTags.Add(new AssetTag
                {
                    AssetId = id,
                    TagId = tag.TagId,
                    IsAiGenerated = false
                });

                finalTags.Add(new { tagId = tag.TagId, tagName = tag.TagName, isAiGenerated = false });
            }

            await _context.SaveChangesAsync();

            // Log activity updates
            bool manualAdded = newManualTags.Any(t => !existingManualTags.Contains(t));
            bool manualRemoved = existingManualTags.Any(t => !newManualTags.Contains(t));
            bool aiUpdated = newAiTags.Count != existingAiTags.Count || newAiTags.Any(t => !existingAiTags.Contains(t));

            if (manualAdded)
            {
                _context.ActivityLogs.Add(new ActivityLog
                {
                    UserId = userId,
                    Action = "Manual Tag Added",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                });
            }

            if (manualRemoved)
            {
                _context.ActivityLogs.Add(new ActivityLog
                {
                    UserId = userId,
                    Action = "Manual Tag Removed",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                });
            }

            if (aiUpdated)
            {
                _context.ActivityLogs.Add(new ActivityLog
                {
                    UserId = userId,
                    Action = "AI Tags Updated",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                });
            }

            await _context.SaveChangesAsync();

            return Ok(finalTags);
        }

        // DELETE: api/assets/{id}/tags/{tagId}
        [HttpDelete("{id}/tags/{tagId}")]
        public async Task<IActionResult> DeleteAssetTag(int id, int tagId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) return Unauthorized();
            int userId = int.Parse(userIdClaim.Value);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            var asset = await _context.Assets.FindAsync(id);
            if (asset == null) return NotFound("Asset not found.");

            if (roleName != "Admin" && asset.UserId != userId)
            {
                return Forbid("You do not have permission to manage this asset's tags.");
            }

            var assetTag = await _context.AssetTags.FirstOrDefaultAsync(at => at.AssetId == id && at.TagId == tagId);
            if (assetTag == null) return NotFound("Tag association not found.");

            bool isAi = assetTag.IsAiGenerated;
            _context.AssetTags.Remove(assetTag);

            if (isAi)
            {
                _context.ActivityLogs.Add(new ActivityLog
                {
                    UserId = userId,
                    Action = "AI Tags Updated",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                });
            }
            else
            {
                _context.ActivityLogs.Add(new ActivityLog
                {
                    UserId = userId,
                    Action = "Manual Tag Removed",
                    EntityName = "Asset",
                    EntityId = id,
                    CreatedAt = DateTime.UtcNow
                });
            }

            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Tag removed successfully." });
        }
    }

    public class SaveAssetTagsDto
    {
        public List<string> Tags { get; set; } = new();
        public List<string> AiTags { get; set; } = new();
    }
}