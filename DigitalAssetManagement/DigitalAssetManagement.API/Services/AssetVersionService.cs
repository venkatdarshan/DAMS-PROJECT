using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class AssetVersionService : IAssetVersionService
    {
        private readonly ApplicationDbContext _context;

        public AssetVersionService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AssetVersionDto> CreateVersionAsync(CreateAssetVersionDto dto)
        {
            var latestVersion = await _context.AssetVersions
                .Where(v => v.AssetId == dto.AssetId)
                .OrderByDescending(v => v.VersionNumber)
                .FirstOrDefaultAsync();

            int nextVersion = latestVersion == null ? 1 : latestVersion.VersionNumber + 1;

            var version = new AssetVersion
            {
                AssetId = dto.AssetId,
                VersionNumber = nextVersion,
                FileName = dto.FileName,
                FilePath = dto.FilePath,
                FileSize = dto.FileSize,
                UserId = dto.UserId,
                CreatedAt = DateTime.UtcNow
            };

            _context.AssetVersions.Add(version);
            await _context.SaveChangesAsync();

            var uploaderName = "Unknown";
            if (dto.UserId.HasValue)
            {
                var u = await _context.Users.FindAsync(dto.UserId.Value);
                if (u != null) uploaderName = u.FullName;
            }

            return new AssetVersionDto
            {
                VersionId = version.VersionId,
                AssetId = version.AssetId,
                VersionNumber = version.VersionNumber,
                FileName = version.FileName,
                FilePath = version.FilePath,
                FileSize = version.FileSize,
                UploadedBy = uploaderName,
                CreatedAt = version.CreatedAt
            };
        }

        public async Task<List<AssetVersionDto>> GetVersionsByAssetIdAsync(int assetId)
        {
            return await _context.AssetVersions
                .Include(v => v.User)
                .Where(v => v.AssetId == assetId)
                .OrderByDescending(v => v.VersionNumber)
                .Select(v => new AssetVersionDto
                {
                    VersionId = v.VersionId,
                    AssetId = v.AssetId,
                    VersionNumber = v.VersionNumber,
                    FileName = v.FileName,
                    FilePath = v.FilePath,
                    FileSize = v.FileSize,
                    UploadedBy = v.User != null ? v.User.FullName : "Unknown",
                    CreatedAt = v.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<bool> RestoreVersionAsync(int versionId, int userId)
        {
            var version = await _context.AssetVersions.FindAsync(versionId);
            if (version == null)
                return false;

            var asset = await _context.Assets.FindAsync(version.AssetId);
            if (asset == null)
                return false;

            asset.FileName = version.FileName;
            asset.FilePath = version.FilePath;
            asset.FileSize = version.FileSize;

            var provider = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
            if (provider.TryGetContentType(version.FileName, out var contentType))
            {
                asset.FileType = contentType;
            }

            asset.UploadedAt = DateTime.UtcNow;

            // Create Activity Log
            var log = new ActivityLog
            {
                UserId = userId,
                Action = "Restored Version",
                EntityName = "Asset",
                EntityId = asset.AssetId,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(log);

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteVersionAsync(int versionId)
        {
            var version = await _context.AssetVersions.FindAsync(versionId);
            if (version == null)
                return false;

            var isFileUsedElsewhere = await _context.Assets.AnyAsync(a => a.FilePath == version.FilePath) ||
                                      await _context.AssetVersions.AnyAsync(v => v.VersionId != versionId && v.FilePath == version.FilePath);

            if (!isFileUsedElsewhere)
            {
                var webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
                var physicalPath = Path.Combine(webRootPath, version.FilePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
                if (File.Exists(physicalPath))
                {
                    try { File.Delete(physicalPath); } catch {}
                }
            }

            _context.AssetVersions.Remove(version);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}