using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;
using DigitalAssetManagement.API.Helpers;


namespace DigitalAssetManagement.API.Services
{
    public class AssetService : IAssetService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;
        private readonly ISemanticSearchService _semanticSearchService;
        private readonly IServiceProvider _serviceProvider;
        private readonly IConfiguration _configuration;

        public AssetService(
            ApplicationDbContext context,
            IWebHostEnvironment environment,
            ISemanticSearchService semanticSearchService,
            IServiceProvider serviceProvider,
            IConfiguration configuration)
        {
            _context = context;
            _environment = environment;
            _semanticSearchService = semanticSearchService;
            _serviceProvider = serviceProvider;
            _configuration = configuration;
        }

        private IQueryable<Asset> FilterVisibleAssets(IQueryable<Asset> query, int userId, string roleName)
        {
            if (roleName == "Admin")
            {
                return query;
            }

            var now = DateTime.UtcNow;
            return query.Where(a =>
                a.UserId == userId ||
                a.Visibility == "Public" ||
                (a.Visibility == "Restricted" && a.RestrictedAssetUsers.Any(rau => rau.UserId == userId)) ||
                _context.AssetShares.Any(s => s.AssetId == a.AssetId && s.SharedWithUserId == userId && s.Status == "Active" && (s.ExpiresAt == null || s.ExpiresAt > now))
            );
        }

        public async Task<IEnumerable<AssetDto>> GetAllAssetsAsync(int userId, string roleName)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, roleName);

            var assets = await query
                .Include(a => a.User)
                .Include(a => a.Category)
                .Include(a => a.AssetTags)
                    .ThenInclude(at => at.Tag)
                .Include(a => a.RestrictedAssetUsers)
                .ToListAsync();

            return assets.Select(a => new AssetDto
            {
                AssetId = a.AssetId,
                Title = a.Title,
                Description = a.Description,
                FileName = a.FileName,
                FilePath = a.FilePath,
                FileType = a.FileType,
                FileSize = a.FileSize,
                UploadedAt = a.UploadedAt,
                UserId = a.UserId,
                CategoryId = a.CategoryId,
                FolderId = a.FolderId,
                UploadedBy = a.User != null ? a.User.FullName : "Unknown",
                CategoryName = a.Category != null ? a.Category.CategoryName : "General",
                Visibility = a.Visibility,
                RestrictedUserIds = a.RestrictedAssetUsers.Select(rau => rau.UserId).ToList(),
                Tags = a.AssetTags != null
                    ? a.AssetTags.Select(at => at.Tag != null ? at.Tag.TagName : "").Where(t => !string.IsNullOrEmpty(t)).ToList()
                    : new List<string>()
            });
        }

        public async Task<AssetDto?> GetAssetByIdAsync(int id, int userId, string roleName)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, roleName);

            var asset = await query
                .Include(a => a.User)
                .Include(a => a.Category)
                .Include(a => a.AssetTags)
                    .ThenInclude(at => at.Tag)
                .Include(a => a.RestrictedAssetUsers)
                .FirstOrDefaultAsync(a => a.AssetId == id);

            if (asset == null)
                return null;

            return new AssetDto
            {
                AssetId = asset.AssetId,
                Title = asset.Title,
                Description = asset.Description,
                FileName = asset.FileName,
                FilePath = asset.FilePath,
                FileType = asset.FileType,
                FileSize = asset.FileSize,
                UploadedAt = asset.UploadedAt,
                UserId = asset.UserId,
                CategoryId = asset.CategoryId,
                FolderId = asset.FolderId,
                UploadedBy = asset.User != null ? asset.User.FullName : "Unknown",
                CategoryName = asset.Category != null ? asset.Category.CategoryName : "General",
                Visibility = asset.Visibility,
                RestrictedUserIds = asset.RestrictedAssetUsers.Select(rau => rau.UserId).ToList(),
                Tags = asset.AssetTags != null
                    ? asset.AssetTags.Select(at => at.Tag != null ? at.Tag.TagName : "").Where(t => !string.IsNullOrEmpty(t)).ToList()
                    : new List<string>()
            };
        }

        public async Task<AssetDto> CreateAssetAsync(
            CreateAssetDto createAssetDto,
            IFormFile file,
            int userId)
        {
            if (file == null || file.Length == 0)
                throw new Exception("Please select a file.");

            var user = await _context.Users
                .FirstOrDefaultAsync(x => x.UserId == userId);

            if (user == null)
                throw new Exception($"User {userId} not found.");

            if (createAssetDto.CategoryId.HasValue)
            {
                var category = await _context.Categories
                    .FirstOrDefaultAsync(c => c.CategoryId == createAssetDto.CategoryId.Value);

                if (category == null)
                    throw new Exception("Category not found.");
            }

            var webRootPath = _environment.WebRootPath;

            if (string.IsNullOrEmpty(webRootPath))
                webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");

            if (!Directory.Exists(webRootPath))
                Directory.CreateDirectory(webRootPath);

            var uploadsFolder = Path.Combine(webRootPath, "uploads");

            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var uniqueFileName = Guid.NewGuid() + Path.GetExtension(file.FileName);

            var physicalPath = Path.Combine(
                uploadsFolder,
                uniqueFileName
            );

            using (var stream = new FileStream(
                physicalPath,
                FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var asset = new Asset
            {
                Title = createAssetDto.Title,
                Description = createAssetDto.Description,
                FileName = file.FileName,
                FilePath = "/uploads/" + uniqueFileName,
                FileType = file.ContentType,
                FileSize = file.Length,
                UploadedAt = DateTime.UtcNow,
                UserId = userId,
                CategoryId = createAssetDto.CategoryId,
                FolderId = createAssetDto.FolderId,
                Visibility = createAssetDto.Visibility ?? "Public"
            };

            _context.Assets.Add(asset);
            await _context.SaveChangesAsync();

            // Save Restricted Users
            if (asset.Visibility == "Restricted" && !string.IsNullOrWhiteSpace(createAssetDto.RestrictedUserIds))
            {
                var ids = createAssetDto.RestrictedUserIds.Split(',', StringSplitOptions.RemoveEmptyEntries)
                                                         .Select(int.Parse)
                                                         .ToList();
                foreach (var rUserId in ids)
                {
                    _context.RestrictedAssetUsers.Add(new RestrictedAssetUser
                    {
                        AssetId = asset.AssetId,
                        UserId = rUserId
                    });
                }
                await _context.SaveChangesAsync();
            }

            // Save Tags
            if (!string.IsNullOrWhiteSpace(createAssetDto.Tags))
            {
                var tagNames = createAssetDto.Tags.Split(',', StringSplitOptions.RemoveEmptyEntries)
                                                 .Select(t => t.Trim().ToLower())
                                                 .Distinct()
                                                 .ToList();
                foreach (var tagName in tagNames)
                {
                    var tag = await _context.Tags.FirstOrDefaultAsync(t => t.TagName.ToLower() == tagName);
                    if (tag == null)
                    {
                        tag = new Tag { TagName = tagName, CreatedAt = DateTime.UtcNow };
                        _context.Tags.Add(tag);
                        await _context.SaveChangesAsync();
                    }
                    _context.AssetTags.Add(new AssetTag { AssetId = asset.AssetId, TagId = tag.TagId });
                }
                await _context.SaveChangesAsync();
            }

            // Log activity: Uploaded Asset
            var log = new ActivityLog
            {
                UserId = userId,
                Action = "Uploaded Asset",
                EntityName = "Asset",
                EntityId = asset.AssetId,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(log);
            await _context.SaveChangesAsync();

            // Trigger background indexing for semantic search
            int newAssetId = asset.AssetId;
            _ = Task.Run(async () =>
            {
                try
                {
                    using var scope = _serviceProvider.CreateScope();
                    var searchSvc = scope.ServiceProvider.GetRequiredService<ISemanticSearchService>();
                    await searchSvc.IndexAssetAsync(newAssetId);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Background indexing error for Asset #{newAssetId}: {ex.Message}");
                }
            });

            return new AssetDto
            {
                AssetId = asset.AssetId,
                Title = asset.Title,
                Description = asset.Description,
                FileName = asset.FileName,
                FilePath = asset.FilePath,
                FileType = asset.FileType,
                FileSize = asset.FileSize,
                UploadedAt = asset.UploadedAt,
                UserId = asset.UserId,
                CategoryId = asset.CategoryId,
                FolderId = asset.FolderId,
                Visibility = asset.Visibility
            };
        }

        public async Task<bool> UpdateAssetAsync(
            int id,
            UpdateAssetDto updateAssetDto,
            int userId,
            string roleName)
        {
            var asset = await _context.Assets
                .Include(a => a.RestrictedAssetUsers)
                .Include(a => a.AssetTags)
                .FirstOrDefaultAsync(a => a.AssetId == id);

            if (asset == null)
                return false;

            bool isAllowed = roleName == "Admin" || asset.UserId == userId;
            if (!isAllowed)
            {
                var now = DateTime.UtcNow;
                var share = await _context.AssetShares
                    .FirstOrDefaultAsync(s => s.AssetId == id && s.SharedWithUserId == userId && s.Status == "Active" && (s.ExpiresAt == null || s.ExpiresAt > now));

                if (share != null && (share.Permission == "Can Edit" || share.Permission == "Edit"))
                {
                    isAllowed = true;
                }
            }

            if (!isAllowed)
            {
                throw new UnauthorizedAccessException("You do not have permission to edit this asset.");
            }

            asset.Title = updateAssetDto.Title;
            asset.Description = updateAssetDto.Description;
            asset.CategoryId = updateAssetDto.CategoryId;
            asset.FolderId = updateAssetDto.FolderId;
            asset.Visibility = updateAssetDto.Visibility;

            if (!string.IsNullOrEmpty(updateAssetDto.FileName))
            {
                asset.FileName = updateAssetDto.FileName;
            }

            if (updateAssetDto.File != null && updateAssetDto.File.Length > 0)
            {
                var webRootPath = _environment.WebRootPath;
                if (string.IsNullOrEmpty(webRootPath))
                    webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");

                var uploadsFolder = Path.Combine(webRootPath, "uploads");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                // Delete old physical file
                if (!string.IsNullOrEmpty(asset.FilePath))
                {
                    var oldFileName = Path.GetFileName(asset.FilePath);
                    var oldPhysicalPath = Path.Combine(uploadsFolder, oldFileName);
                    if (System.IO.File.Exists(oldPhysicalPath))
                    {
                        try
                        {
                            System.IO.File.Delete(oldPhysicalPath);
                        }
                        catch (Exception) { /* ignore */ }
                    }
                }

                // Upload new file
                var uniqueFileName = Guid.NewGuid() + Path.GetExtension(updateAssetDto.File.FileName);
                var physicalPath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(physicalPath, FileMode.Create))
                {
                    await updateAssetDto.File.CopyToAsync(stream);
                }

                asset.FilePath = "/uploads/" + uniqueFileName;
                asset.FileType = updateAssetDto.File.ContentType;
                asset.FileSize = updateAssetDto.File.Length;

                if (string.IsNullOrEmpty(updateAssetDto.FileName))
                {
                    asset.FileName = updateAssetDto.File.FileName;
                }
            }

            // Update Restricted Users
            _context.RestrictedAssetUsers.RemoveRange(asset.RestrictedAssetUsers);
            if (updateAssetDto.Visibility == "Restricted" && updateAssetDto.RestrictedUserIds != null)
            {
                foreach (var rUserId in updateAssetDto.RestrictedUserIds)
                {
                    _context.RestrictedAssetUsers.Add(new RestrictedAssetUser
                    {
                        AssetId = id,
                        UserId = rUserId
                    });
                }
            }

            // Update Tags
            _context.AssetTags.RemoveRange(asset.AssetTags);
            if (updateAssetDto.Tags != null)
            {
                foreach (var tName in updateAssetDto.Tags)
                {
                    var cleanName = tName.Trim().ToLower();
                    if (string.IsNullOrEmpty(cleanName)) continue;

                    var tag = await _context.Tags.FirstOrDefaultAsync(t => t.TagName.ToLower() == cleanName);
                    if (tag == null)
                    {
                        tag = new Tag { TagName = cleanName, CreatedAt = DateTime.UtcNow };
                        _context.Tags.Add(tag);
                        await _context.SaveChangesAsync();
                    }
                    _context.AssetTags.Add(new AssetTag
                    {
                        AssetId = id,
                        TagId = tag.TagId
                    });
                }
            }

            // Create Activity Log
            var log = new ActivityLog
            {
                UserId = userId,
                Action = "Edited Asset",
                EntityName = "Asset",
                EntityId = id,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(log);

            await _context.SaveChangesAsync();

            // Trigger background indexing update for semantic search
            int updatedAssetId = id;
            _ = Task.Run(async () =>
            {
                try
                {
                    using var scope = _serviceProvider.CreateScope();
                    var searchSvc = scope.ServiceProvider.GetRequiredService<ISemanticSearchService>();
                    await searchSvc.IndexAssetAsync(updatedAssetId);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Background indexing error for Asset #{updatedAssetId}: {ex.Message}");
                }
            });

            return true;
        }

        public async Task<bool> DeleteAssetAsync(int id, int userId, string roleName)
        {
            var asset = await _context.Assets.FindAsync(id);

            if (asset == null)
                return false;

            if (asset.UserId != userId && roleName != "Admin")
            {
                throw new UnauthorizedAccessException("Only the original uploader can delete this asset.");
            }

            var webRootPath = _environment.WebRootPath;
            if (string.IsNullOrEmpty(webRootPath))
                webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");

            // 1. Delete main physical file
            var physicalPath = Path.Combine(
                webRootPath,
                asset.FilePath.TrimStart('/')
                    .Replace('/', Path.DirectorySeparatorChar)
            );
            if (File.Exists(physicalPath))
            {
                try { File.Delete(physicalPath); } catch {}
            }

            // 2. Delete version physical files & mappings
            var versions = await _context.AssetVersions.Where(v => v.AssetId == id).ToListAsync();
            foreach (var version in versions)
            {
                var vPath = Path.Combine(webRootPath, version.FilePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
                if (File.Exists(vPath))
                {
                    try { File.Delete(vPath); } catch {}
                }
            }
            _context.AssetVersions.RemoveRange(versions);

            // 3. Delete tag mappings
            var tagMaps = await _context.AssetTags.Where(at => at.AssetId == id).ToListAsync();
            _context.AssetTags.RemoveRange(tagMaps);

            // 4. Delete favorites
            var favorites = await _context.Favorites.Where(f => f.AssetId == id).ToListAsync();
            _context.Favorites.RemoveRange(favorites);

            // 5. Delete shares
            var shares = await _context.AssetShares.Where(s => s.AssetId == id).ToListAsync();
            _context.AssetShares.RemoveRange(shares);

            // 6. Delete comments
            var comments = await _context.Comments.Where(c => c.AssetId == id).ToListAsync();
            _context.Comments.RemoveRange(comments);

            // 7. Delete download history
            var downloads = await _context.AssetDownloads.Where(ad => ad.AssetId == id).ToListAsync();
            _context.AssetDownloads.RemoveRange(downloads);

            // 8. Delete activity logs
            var activityLogs = await _context.ActivityLogs.Where(al => al.EntityName == "Asset" && al.EntityId == id).ToListAsync();
            _context.ActivityLogs.RemoveRange(activityLogs);

            // 9. Delete restricted users mappings
            var restrictedUsers = await _context.RestrictedAssetUsers.Where(rau => rau.AssetId == id).ToListAsync();
            _context.RestrictedAssetUsers.RemoveRange(restrictedUsers);

            _context.Assets.Remove(asset);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<(byte[] FileBytes, string ContentType, string FileName)?> DownloadAssetAsync(
            int id,
            int userId,
            string roleName)
        {
            var asset = await _context.Assets
                .FirstOrDefaultAsync(a => a.AssetId == id);

            if (asset == null)
                return null;

            bool isAllowed = roleName == "Admin" || asset.UserId == userId;
            if (!isAllowed)
            {
                var now = DateTime.UtcNow;
                var share = await _context.AssetShares
                    .FirstOrDefaultAsync(s => s.AssetId == id && s.SharedWithUserId == userId && s.Status == "Active" && (s.ExpiresAt == null || s.ExpiresAt > now));

                if (share != null)
                {
                    if (share.Permission == "View" || share.Permission == "View Only")
                    {
                        throw new UnauthorizedAccessException("You do not have permission to download this file (View Only access).");
                    }
                    else if (share.Permission == "Can Download" || share.Permission == "Download" || share.Permission == "Can Edit" || share.Permission == "Edit")
                    {
                        isAllowed = true;
                    }
                }
                else if (asset.Visibility == "Public")
                {
                    isAllowed = true;
                }
                else if (asset.Visibility == "Restricted")
                {
                    isAllowed = await _context.RestrictedAssetUsers.AnyAsync(rau => rau.AssetId == id && rau.UserId == userId);
                }
            }

            if (!isAllowed)
                throw new UnauthorizedAccessException("You are not authorized to download this file.");

            var webRootPath = _environment.WebRootPath;

            if (string.IsNullOrEmpty(webRootPath))
                webRootPath = Path.Combine(
                    Directory.GetCurrentDirectory(),
                    "wwwroot"
                );

            var physicalPath = Path.Combine(
                webRootPath,
                asset.FilePath.TrimStart('/')
                    .Replace('/', Path.DirectorySeparatorChar)
            );

            if (!File.Exists(physicalPath))
                return null;

            var fileBytes = await File.ReadAllBytesAsync(physicalPath);

            return (
                fileBytes,
                asset.FileType,
                asset.FileName
            );
        }

        public async Task<(byte[] FileBytes, string ContentType)?> PreviewAssetAsync(
            int id,
            int userId,
            string roleName)
        {
            var asset = await _context.Assets
                .FirstOrDefaultAsync(a => a.AssetId == id);

            if (asset == null)
                return null;

            bool isAllowed = roleName == "Admin" || asset.UserId == userId;
            if (!isAllowed)
            {
                var now = DateTime.UtcNow;
                var hasActiveShare = await _context.AssetShares
                    .AnyAsync(s => s.AssetId == id && s.SharedWithUserId == userId && s.Status == "Active" && (s.ExpiresAt == null || s.ExpiresAt > now));

                if (hasActiveShare)
                {
                    isAllowed = true;
                }
                else if (asset.Visibility == "Public")
                {
                    isAllowed = true;
                }
                else if (asset.Visibility == "Restricted")
                {
                    isAllowed = await _context.RestrictedAssetUsers.AnyAsync(rau => rau.AssetId == id && rau.UserId == userId);
                }
            }

            if (!isAllowed)
                throw new UnauthorizedAccessException("You are not authorized to preview this file.");

            var webRootPath = _environment.WebRootPath;

            if (string.IsNullOrEmpty(webRootPath))
            {
                webRootPath = Path.Combine(
                    Directory.GetCurrentDirectory(),
                    "wwwroot"
                );
            }

            var physicalPath = Path.Combine(
                webRootPath,
                asset.FilePath.TrimStart('/')
                    .Replace('/', Path.DirectorySeparatorChar)
            );

            if (!File.Exists(physicalPath))
                return null;

            var fileBytes = await File.ReadAllBytesAsync(physicalPath);

            return (
                fileBytes,
                asset.FileType
            );
        }
        public async Task<AssetSearchResponseDto> SearchAssetsAsync(
            SearchAssetDto dto, int userId, string roleName)
        {
            var query = _context.Assets.AsNoTracking().AsQueryable();
            query = FilterVisibleAssets(query, userId, roleName);

            var rawQuery = dto.Query ?? dto.Q ?? dto.Title;
            var searchPhrase = (rawQuery ?? "").Trim().ToLower();
            var searchMode = (dto.SearchMode ?? "Hybrid").Trim();
            var keywords = searchPhrase.Split(new[] { ' ', ',', ';' }, StringSplitOptions.RemoveEmptyEntries)
                                       .Select(k => k.Trim())
                                       .Where(k => !string.IsNullOrEmpty(k))
                                       .ToList();

            var resolvedCategoryId = dto.CategoryId ?? dto.Category;
            var resolvedFolderId = dto.FolderId ?? dto.Folder;
            var resolvedTagId = dto.TagId ?? dto.Tag;
            var resolvedFileType = dto.FileType ?? dto.Type;

            // 1. Structured Filters (AND logic)
            if (resolvedCategoryId.HasValue)
            {
                if (resolvedCategoryId.Value == 0)
                {
                    query = query.Where(a => a.CategoryId == null);
                }
                else
                {
                    var categoryExists = await _context.Categories.AnyAsync(c => c.CategoryId == resolvedCategoryId.Value);
                    if (!categoryExists)
                    {
                        return new AssetSearchResponseDto
                        {
                            Items = new List<AssetSearchResultDto>(),
                            TotalCount = 0,
                            Page = dto.Page > 0 ? dto.Page : 1,
                            PageSize = dto.PageSize > 0 ? dto.PageSize : 20,
                            TotalPages = 0,
                            HasNextPage = false,
                            HasPreviousPage = false
                        };
                    }
                    query = query.Where(a => a.CategoryId == resolvedCategoryId.Value);
                }
            }

            if (resolvedFolderId.HasValue)
            {
                query = query.Where(a => a.FolderId == resolvedFolderId.Value);
            }

            if (resolvedTagId.HasValue)
            {
                query = query.Where(a => a.AssetTags.Any(at => at.TagId == resolvedTagId.Value));
            }

            if (dto.OwnerId.HasValue)
            {
                query = query.Where(a => a.UserId == dto.OwnerId.Value);
            }

            if (!string.IsNullOrWhiteSpace(dto.MimeType))
            {
                query = query.Where(a => a.FileType.Contains(dto.MimeType));
            }

            if (!string.IsNullOrWhiteSpace(resolvedFileType))
            {
                var ft = resolvedFileType.ToLower().Trim();
                if (ft == "image")
                {
                    query = query.Where(a => a.FileType.StartsWith("image/"));
                }
                else if (ft == "pdf")
                {
                    query = query.Where(a => a.FileType.Contains("pdf") || a.FileName.EndsWith(".pdf"));
                }
                else if (ft == "video")
                {
                    query = query.Where(a => a.FileType.StartsWith("video/"));
                }
                else if (ft == "document" || ft == "doc" || ft == "docx")
                {
                    query = query.Where(a => a.FileType.Contains("word") || a.FileType.Contains("document") ||
                                             a.FileType.Contains("excel") || a.FileType.Contains("spreadsheet") ||
                                             a.FileType.Contains("presentation") || a.FileType.Contains("msword") ||
                                             a.FileType.Contains("officedocument") || a.FileName.EndsWith(".doc") ||
                                             a.FileName.EndsWith(".docx") || a.FileName.EndsWith(".xls") ||
                                             a.FileName.EndsWith(".xlsx") || a.FileName.EndsWith(".ppt") ||
                                             a.FileName.EndsWith(".pptx"));
                }
                else
                {
                    query = query.Where(a => a.FileType.Contains(ft) || a.FileName.EndsWith(ft));
                }
            }

            if (dto.FromDate.HasValue)
            {
                query = query.Where(a => a.UploadedAt >= dto.FromDate.Value);
            }

            if (dto.ToDate.HasValue)
            {
                query = query.Where(a => a.UploadedAt <= dto.ToDate.Value);
            }

            // 2. Perform Search Mode Filtering (Keyword, Semantic, Hybrid)
            var candidateAssetIds = await query.Select(a => a.AssetId).ToListAsync();
            var semanticScores = new Dictionary<int, double>();

            if (!string.IsNullOrWhiteSpace(searchPhrase))
            {
                if (searchMode.Equals("Keyword", StringComparison.OrdinalIgnoreCase))
                {
                    query = query.Where(a =>
                        a.FileName.Contains(searchPhrase) ||
                        a.Title.Contains(searchPhrase) ||
                        (a.Description != null && a.Description.Contains(searchPhrase)) ||
                        (a.FileType != null && a.FileType.Contains(searchPhrase)) ||
                        (a.OcrText != null && a.OcrText.Contains(searchPhrase)) ||
                        (a.Category != null && a.Category.CategoryName.Contains(searchPhrase)) ||
                        (a.Folder != null && a.Folder.FolderName.Contains(searchPhrase)) ||
                        (a.User != null && a.User.FullName.Contains(searchPhrase)) ||
                        a.AssetTags.Any(at => at.Tag != null && at.Tag.TagName.Contains(searchPhrase))
                    );
                }
                else if (searchMode.Equals("Semantic", StringComparison.OrdinalIgnoreCase))
                {
                    var semResults = await _semanticSearchService.SearchSemanticallyAsync(
                        searchPhrase, candidateAssetIds, limit: 200, threshold: 0.20);

                    foreach (var res in semResults)
                    {
                        semanticScores[res.AssetId] = res.SemanticScore;
                    }

                    if (semanticScores.Any())
                    {
                        var matchingIds = semanticScores.Keys.ToList();
                        query = query.Where(a => matchingIds.Contains(a.AssetId));
                    }
                    else
                    {
                        query = query.Where(a =>
                            a.FileName.Contains(searchPhrase) ||
                            a.Title.Contains(searchPhrase) ||
                            (a.Description != null && a.Description.Contains(searchPhrase)) ||
                            (a.Category != null && a.Category.CategoryName.Contains(searchPhrase)) ||
                            a.AssetTags.Any(at => at.Tag != null && at.Tag.TagName.Contains(searchPhrase))
                        );
                    }
                }
                else // Default: Hybrid Mode
                {
                    try
                    {
                        var semResults = await _semanticSearchService.SearchSemanticallyAsync(
                            searchPhrase, candidateAssetIds, limit: 200, threshold: 0.15);

                        foreach (var res in semResults)
                        {
                            semanticScores[res.AssetId] = res.SemanticScore;
                        }
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Semantic search fallback: {ex.Message}");
                    }

                    if (semanticScores.Any())
                    {
                        var matchingSemIds = semanticScores.Keys.ToList();
                        query = query.Where(a =>
                            matchingSemIds.Contains(a.AssetId) ||
                            a.FileName.Contains(searchPhrase) ||
                            a.Title.Contains(searchPhrase) ||
                            (a.Description != null && a.Description.Contains(searchPhrase)) ||
                            (a.Category != null && a.Category.CategoryName.Contains(searchPhrase)) ||
                            (a.Folder != null && a.Folder.FolderName.Contains(searchPhrase)) ||
                            a.AssetTags.Any(at => at.Tag != null && at.Tag.TagName.Contains(searchPhrase))
                        );
                    }
                    else
                    {
                        query = query.Where(a =>
                            a.FileName.Contains(searchPhrase) ||
                            a.Title.Contains(searchPhrase) ||
                            (a.Description != null && a.Description.Contains(searchPhrase)) ||
                            (a.Category != null && a.Category.CategoryName.Contains(searchPhrase)) ||
                            (a.Folder != null && a.Folder.FolderName.Contains(searchPhrase)) ||
                            a.AssetTags.Any(at => at.Tag != null && at.Tag.TagName.Contains(searchPhrase))
                        );
                    }
                }
            }

            // 3. Count Total Matching Assets
            int totalCount = await query.CountAsync();

            // 4. Load full objects for sorting & DTO projection
            int page = dto.Page > 0 ? dto.Page : 1;
            int pageSize = dto.PageSize > 0 ? dto.PageSize : 20;

            var allMatchingAssets = await query
                .Include(a => a.User)
                .Include(a => a.Category)
                .Include(a => a.Folder)
                .Include(a => a.AssetTags)
                    .ThenInclude(at => at.Tag)
                .Include(a => a.RestrictedAssetUsers)
                .Include(a => a.AssetDownloads)
                .AsNoTracking()
                .ToListAsync();

            // User Favorites Lookup
            var favoriteAssetIds = await _context.Favorites
                .AsNoTracking()
                .Where(f => f.UserId == userId)
                .Select(f => f.AssetId)
                .ToListAsync();

            // Calculate Hybrid / Semantic / Keyword Relevance Scores
            double kwWeight = 0.4;
            double semWeight = 0.6;

            var scoredDtos = allMatchingAssets.Select(a =>
            {
                double kwScoreRaw = ComputeRelevanceScore(a, searchPhrase, keywords);
                double kwScoreNorm = Math.Min(1.0, kwScoreRaw / 100.0);
                double semScore = semanticScores.ContainsKey(a.AssetId) ? semanticScores[a.AssetId] : 0.0;

                double finalScore = 0.0;
                string matchType = "Keyword";

                if (searchMode.Equals("Semantic", StringComparison.OrdinalIgnoreCase))
                {
                    finalScore = semScore > 0 ? semScore : kwScoreNorm;
                    matchType = semScore > 0 ? "Semantic" : "Keyword";
                }
                else if (searchMode.Equals("Keyword", StringComparison.OrdinalIgnoreCase))
                {
                    finalScore = kwScoreNorm;
                    matchType = "Keyword";
                }
                else // Hybrid
                {
                    finalScore = (kwScoreNorm * kwWeight) + (semScore * semWeight);
                    if (semScore > 0.30 && kwScoreNorm > 0.30)
                        matchType = "Hybrid";
                    else if (semScore > 0.30)
                        matchType = "Semantic";
                    else
                        matchType = "Keyword";
                }

                return new AssetSearchResultDto
                {
                    AssetId = a.AssetId,
                    Title = a.Title,
                    Description = a.Description,
                    FileName = a.FileName,
                    FilePath = a.FilePath,
                    FileType = a.FileType,
                    FileSize = a.FileSize,
                    UploadedAt = a.UploadedAt,
                    UserId = a.UserId,
                    CategoryId = a.CategoryId,
                    FolderId = a.FolderId,
                    UploadedBy = a.User != null ? a.User.FullName : "Unknown",
                    CategoryName = a.Category != null ? a.Category.CategoryName : "General",
                    Visibility = a.Visibility,
                    RestrictedUserIds = a.RestrictedAssetUsers != null ? a.RestrictedAssetUsers.Select(rau => rau.UserId).ToList() : new List<int>(),
                    Tags = a.AssetTags != null ? a.AssetTags.Select(at => at.Tag != null ? at.Tag.TagName : "").Where(t => !string.IsNullOrEmpty(t)).ToList() : new List<string>(),
                    IsFavorite = favoriteAssetIds.Contains(a.AssetId),
                    RelevanceScore = Math.Round(finalScore * 100, 1),
                    SemanticScore = Math.Round(semScore * 100, 1),
                    MatchType = matchType,
                    HighlightedMatch = GetHighlightedMatch(a, searchPhrase)
                };
            });

            // Server-side Sorting
            bool isAsc = (dto.SortOrder ?? "").ToLower() == "asc";
            string sortBy = (dto.SortBy ?? "relevance").ToLower();

            IEnumerable<AssetSearchResultDto> sortedList;
            switch (sortBy)
            {
                case "newest":
                    sortedList = isAsc ? scoredDtos.OrderBy(x => x.UploadedAt) : scoredDtos.OrderByDescending(x => x.UploadedAt);
                    break;
                case "oldest":
                    sortedList = isAsc ? scoredDtos.OrderByDescending(x => x.UploadedAt) : scoredDtos.OrderBy(x => x.UploadedAt);
                    break;
                case "name":
                case "name_asc":
                    sortedList = isAsc ? scoredDtos.OrderByDescending(x => x.Title) : scoredDtos.OrderBy(x => x.Title);
                    break;
                case "name_desc":
                case "name_z-a":
                    sortedList = isAsc ? scoredDtos.OrderBy(x => x.Title) : scoredDtos.OrderByDescending(x => x.Title);
                    break;
                case "size":
                case "largest":
                    sortedList = isAsc ? scoredDtos.OrderBy(x => x.FileSize) : scoredDtos.OrderByDescending(x => x.FileSize);
                    break;
                case "smallest":
                case "size_asc":
                    sortedList = isAsc ? scoredDtos.OrderByDescending(x => x.FileSize) : scoredDtos.OrderBy(x => x.FileSize);
                    break;
                default: // relevance
                    sortedList = scoredDtos.OrderByDescending(x => x.RelevanceScore).ThenByDescending(x => x.UploadedAt);
                    break;
            }

            var pagedItems = sortedList.Skip((page - 1) * pageSize).Take(pageSize).ToList();
            int totalPages = (int)Math.Ceiling((double)totalCount / pageSize);

            return new AssetSearchResponseDto
            {
                Items = pagedItems,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize,
                TotalPages = totalPages,
                HasNextPage = page < totalPages,
                HasPreviousPage = page > 1
            };
        }

        public async Task<IEnumerable<string>> GetAutocompleteSuggestionsAsync(
            string query, int userId, string roleName)
        {
            if (string.IsNullOrWhiteSpace(query))
                return Enumerable.Empty<string>();

            var q = query.Trim().ToLower();

            var visibleAssets = _context.Assets.AsQueryable();
            visibleAssets = FilterVisibleAssets(visibleAssets, userId, roleName);

            var matchedTitles = await visibleAssets
                .Where(a => a.Title.ToLower().Contains(q))
                .Select(a => a.Title)
                .Take(5)
                .ToListAsync();

            var matchedTags = await _context.Tags
                .Where(t => t.TagName.ToLower().Contains(q))
                .Select(t => t.TagName)
                .Take(3)
                .ToListAsync();

            var matchedCategories = await _context.Categories
                .Where(c => c.CategoryName.ToLower().Contains(q))
                .Select(c => c.CategoryName)
                .Take(3)
                .ToListAsync();

            var suggestions = matchedTitles
                .Concat(matchedTags)
                .Concat(matchedCategories)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .Take(8);

            return suggestions;
        }

        private double ComputeRelevanceScore(Asset a, string searchPhrase, List<string> keywords)
        {
            if (string.IsNullOrWhiteSpace(searchPhrase))
                return 0;

            double score = 0;
            var titleLower = a.Title.ToLower();
            var descLower = (a.Description ?? "").ToLower();
            var fileLower = a.FileName.ToLower();
            var fileTypeLower = a.FileType.ToLower();
            var catLower = (a.Category != null ? a.Category.CategoryName : "general").ToLower();
            var folderLower = (a.Folder != null ? a.Folder.FolderName : "").ToLower();
            var ocrLower = (a.OcrText ?? "").ToLower();
            var uploaderLower = (a.User != null ? a.User.FullName : "").ToLower();
            var fileNameWithoutExt = System.IO.Path.GetFileNameWithoutExtension(fileLower);

            // 1. Exact asset name match
            if (titleLower == searchPhrase || fileLower == searchPhrase || fileNameWithoutExt == searchPhrase)
            {
                score += 100;
            }
            // 2. Asset name starts with query
            else if (titleLower.StartsWith(searchPhrase) || fileLower.StartsWith(searchPhrase) || fileNameWithoutExt.StartsWith(searchPhrase))
            {
                score += 80;
            }
            // 3. Asset name contains query
            else if (titleLower.Contains(searchPhrase) || fileLower.Contains(searchPhrase) || fileNameWithoutExt.Contains(searchPhrase))
            {
                score += 60;
            }

            // 4. Exact tag match
            if (a.AssetTags != null)
            {
                foreach (var tag in a.AssetTags.Select(at => at.Tag?.TagName.ToLower() ?? ""))
                {
                    if (tag == searchPhrase) score += 50;
                    else if (tag.Contains(searchPhrase)) score += 30;
                }
            }

            // 5. Category match
            if (catLower == searchPhrase) score += 40;
            else if (catLower.Contains(searchPhrase)) score += 20;

            // 6. Folder match
            if (folderLower == searchPhrase) score += 30;
            else if (folderLower.Contains(searchPhrase)) score += 15;

            // 7. Description match
            if (descLower.Contains(searchPhrase)) score += 20;

            // 8. OCR text match
            if (ocrLower.Contains(searchPhrase)) score += 15;

            // 9. Metadata/uploader name match
            if (uploaderLower.Contains(searchPhrase)) score += 10;

            // 10. File type match
            if (fileTypeLower.Contains(searchPhrase)) score += 20;

            // Logical phrase matches
            foreach (var word in keywords)
            {
                if (titleLower.Contains(word)) score += 10;
                if (fileLower.Contains(word) || fileNameWithoutExt.Contains(word)) score += 10;
                if (descLower.Contains(word)) score += 5;
                if (ocrLower.Contains(word)) score += 4;
                if (catLower.Contains(word)) score += 5;
                if (folderLower.Contains(word)) score += 3;
                if (fileTypeLower.Contains(word)) score += 5;
            }

            return score;
        }

        private string? GetHighlightedMatch(Asset a, string searchPhrase)
        {
            if (string.IsNullOrWhiteSpace(searchPhrase))
                return null;

            var descLower = (a.Description ?? "").ToLower();
            var ocrLower = (a.OcrText ?? "").ToLower();

            if (descLower.Contains(searchPhrase))
            {
                return GetSnippet(a.Description!, searchPhrase);
            }
            if (ocrLower.Contains(searchPhrase))
            {
                return "OCR match: " + GetSnippet(a.OcrText!, searchPhrase);
            }
            if (a.AssetTags != null && a.AssetTags.Any(at => at.Tag != null && at.Tag.TagName.ToLower().Contains(searchPhrase)))
            {
                return "Tags match: " + string.Join(", ", a.AssetTags.Select(at => at.Tag?.TagName));
            }

            return null;
        }

        private string GetSnippet(string text, string query)
        {
            int index = text.ToLower().IndexOf(query);
            if (index == -1)
                return text.Length > 60 ? text.Substring(0, 60) + "..." : text;

            int start = Math.Max(0, index - 25);
            int length = Math.Min(text.Length - start, query.Length + 50);
            string snippet = text.Substring(start, length);
            if (start > 0) snippet = "..." + snippet;
            if (start + length < text.Length) snippet = snippet + "...";
            return snippet;
        }

        public async Task<AssetDetailsDto?> GetAssetById(int id, int userId, string roleName)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, roleName);

            var asset = await query
                .Include(a => a.Category)
                .Include(a => a.User)
                .Include(a => a.AssetTags)
                    .ThenInclude(at => at.Tag)
                .Include(a => a.RestrictedAssetUsers)
                .FirstOrDefaultAsync(a => a.AssetId == id);

            if (asset == null)
                return null;

            var isFavorite = await _context.Favorites.AnyAsync(f => f.UserId == userId && f.AssetId == id);

            return new AssetDetailsDto
            {
                AssetId = asset.AssetId,
                Title = asset.Title,
                Description = asset.Description,
                FileName = asset.FileName,
                FileType = asset.FileType,
                FileSize = asset.FileSize,
                FilePath = asset.FilePath,
                UploadedAt = asset.UploadedAt,
                UserId = asset.UserId,
                UploadedBy = asset.User != null ? asset.User.FullName : "-",
                CategoryId = asset.CategoryId.GetValueOrDefault(),
                CategoryName = asset.Category != null ? asset.Category.CategoryName : "-",
                Visibility = asset.Visibility,
                RestrictedUserIds = asset.RestrictedAssetUsers.Select(rau => rau.UserId).ToList(),
                Tags = asset.AssetTags.Select(at => at.Tag != null ? at.Tag.TagName : "").Where(t => !string.IsNullOrEmpty(t)).ToList(),
                IsFavorite = isFavorite
            };
        }
    }
}