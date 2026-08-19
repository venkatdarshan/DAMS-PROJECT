using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class AssetDownloadService : IAssetDownloadService
    {
        private readonly ApplicationDbContext _context;

        public AssetDownloadService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AssetDownloadDto> DownloadAssetAsync(int assetId, int userId, string? ipAddress)
        {
            var asset = await _context.Assets.FindAsync(assetId);

            if (asset == null)
                throw new Exception("Asset not found.");

            var user = await _context.Users.FindAsync(userId);

            if (user == null)
                throw new Exception("User not found.");

            var download = new AssetDownload
            {
                AssetId = assetId,
                UserId = userId,
                DownloadedAt = DateTime.UtcNow,
                IPAddress = ipAddress
            };

            _context.AssetDownloads.Add(download);
            
            // Log activity: Downloaded Asset
            var log = new ActivityLog
            {
                UserId = userId,
                Action = "Downloaded Asset",
                EntityName = "Asset",
                EntityId = assetId,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(log);

            await _context.SaveChangesAsync();

            return new AssetDownloadDto
            {
                DownloadId = download.DownloadId,
                AssetId = asset.AssetId,
                AssetTitle = asset.Title,
                UserId = user.UserId,
                UserName = user.Username,
                DownloadedAt = download.DownloadedAt,
                IPAddress = download.IPAddress
            };
        }

        public async Task<IEnumerable<AssetDownloadDto>> GetAllDownloadsAsync()
        {
            return await _context.AssetDownloads
                .Include(d => d.Asset)
                .Include(d => d.User)
                .Select(d => new AssetDownloadDto
                {
                    DownloadId = d.DownloadId,
                    AssetId = d.AssetId,
                    AssetTitle = d.Asset!.Title,
                    UserId = d.UserId,
                    UserName = d.User!.Username,
                    DownloadedAt = d.DownloadedAt,
                    IPAddress = d.IPAddress
                })
                .ToListAsync();
        }

        public async Task<IEnumerable<AssetDownloadDto>> GetDownloadsByAssetAsync(int assetId)
        {
            return await _context.AssetDownloads
                .Include(d => d.Asset)
                .Include(d => d.User)
                .Where(d => d.AssetId == assetId)
                .Select(d => new AssetDownloadDto
                {
                    DownloadId = d.DownloadId,
                    AssetId = d.AssetId,
                    AssetTitle = d.Asset!.Title,
                    UserId = d.UserId,
                    UserName = d.User!.Username,
                    DownloadedAt = d.DownloadedAt,
                    IPAddress = d.IPAddress
                })
                .ToListAsync();
        }

        public async Task<IEnumerable<AssetDownloadDto>> GetDownloadsByUserAsync(int userId)
        {
            return await _context.AssetDownloads
                .Include(d => d.Asset)
                .Include(d => d.User)
                .Where(d => d.UserId == userId)
                .Select(d => new AssetDownloadDto
                {
                    DownloadId = d.DownloadId,
                    AssetId = d.AssetId,
                    AssetTitle = d.Asset!.Title,
                    UserId = d.UserId,
                    UserName = d.User!.Username,
                    DownloadedAt = d.DownloadedAt,
                    IPAddress = d.IPAddress
                })
                .ToListAsync();
        }
    }
}