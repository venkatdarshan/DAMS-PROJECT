using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class AssetService : IAssetService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public AssetService(
            ApplicationDbContext context,
            IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        private IQueryable<Asset> FilterVisibleAssets(IQueryable<Asset> query, int userId, string roleName)
        {
            if (roleName == "Admin")
            {
                return query;
            }

            return query.Where(a =>
                a.UserId == userId ||
                a.Visibility == "Public" ||
                (a.Visibility == "Restricted" && a.RestrictedAssetUsers.Any(rau => rau.UserId == userId))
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

            if (asset.UserId != userId && roleName != "Admin")
            {
                throw new UnauthorizedAccessException("Only the original uploader can edit this asset.");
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
                if (asset.Visibility == "Public")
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
                if (asset.Visibility == "Public")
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
        public async Task<IEnumerable<AssetDto>> SearchAssetsAsync(
            SearchAssetDto dto, int userId, string roleName)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, roleName);

            if (!string.IsNullOrWhiteSpace(dto.Title))
            {
                var searchPhrase = dto.Title.Trim();
                var keywords = searchPhrase.Split(new[] { ' ', ',', ';' }, StringSplitOptions.RemoveEmptyEntries);

                foreach (var keyword in keywords)
                {
                    var kw = keyword.Trim();
                    query = query.Where(a =>
                        a.Title.Contains(kw) ||
                        (a.Description != null && a.Description.Contains(kw)) ||
                        a.FileName.Contains(kw) ||
                        a.FileType.Contains(kw) ||
                        (a.Folder != null && a.Folder.FolderName.Contains(kw)) ||
                        (a.Category != null && a.Category.CategoryName.Contains(kw)) ||
                        a.AssetTags.Any(at => at.Tag != null && at.Tag.TagName.Contains(kw)) ||
                        (a.User != null && a.User.FullName.Contains(kw)) ||
                        a.Visibility.Contains(kw)
                    );
                }
            }

            if (dto.FolderId.HasValue)
            {
                query = query.Where(
                    a => a.FolderId == dto.FolderId.Value
                );
            }

            if (dto.CategoryId.HasValue)
            {
                query = query.Where(
                    a => a.CategoryId == dto.CategoryId.Value
                );
            }

            if (!string.IsNullOrWhiteSpace(dto.FileType))
            {
                query = query.Where(
                    a => a.FileType.Contains(dto.FileType)
                );
            }

            if (dto.FromDate.HasValue)
            {
                query = query.Where(
                    a => a.UploadedAt >= dto.FromDate.Value
                );
            }

            if (dto.ToDate.HasValue)
            {
                query = query.Where(
                    a => a.UploadedAt <= dto.ToDate.Value
                );
            }

            if (dto.TagId.HasValue)
            {
                query = query.Where(
                    a => _context.AssetTags.Any(
                        at =>
                            at.AssetId == a.AssetId &&
                            at.TagId == dto.TagId.Value
                    )
                );
            }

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
                Tags = asset.AssetTags.Select(at => at.Tag != null ? at.Tag.TagName : "").Where(t => !string.IsNullOrEmpty(t)).ToList()
            };
        }
    }
}