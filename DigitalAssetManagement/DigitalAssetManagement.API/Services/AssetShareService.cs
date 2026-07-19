using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class AssetShareService : IAssetShareService
    {
        private readonly ApplicationDbContext _context;

        public AssetShareService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AssetShareDto> ShareAssetAsync(
            int sharedByUserId,
            CreateAssetShareDto dto)
        {
            var asset = await _context.Assets
                .FirstOrDefaultAsync(a => a.AssetId == dto.AssetId);

            if (asset == null)
                throw new Exception("Asset not found.");

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserId == dto.SharedWithUserId);

            if (user == null)
                throw new Exception("User not found.");

            var share = new AssetShare
            {
                AssetId = dto.AssetId,
                SharedByUserId = sharedByUserId,
                SharedWithUserId = dto.SharedWithUserId
            };

            _context.AssetShares.Add(share);

            // Log activity: Shared Asset
            var log = new ActivityLog
            {
                UserId = sharedByUserId,
                Action = "Shared Asset",
                EntityName = "Asset",
                EntityId = dto.AssetId,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(log);

            await _context.SaveChangesAsync();

            return new AssetShareDto
            {
                ShareId = share.ShareId,
                AssetId = asset.AssetId,
                AssetTitle = asset.Title,
                SharedByUserId = sharedByUserId,
                SharedBy = "",
                SharedWithUserId = user.UserId,
                SharedWith = user.Username,
                SharedAt = share.SharedAt
            };
        }

        public async Task<IEnumerable<AssetShareDto>> GetSharedAssetsAsync(int userId)
        {
            return await _context.AssetShares
                .Include(s => s.Asset)
                .Include(s => s.SharedByUser)
                .Include(s => s.SharedWithUser)
                .Where(s => s.SharedWithUserId == userId)
                .Select(s => new AssetShareDto
                {
                    ShareId = s.ShareId,
                    AssetId = s.AssetId,
                    AssetTitle = s.Asset!.Title,
                    SharedByUserId = s.SharedByUserId,
                    SharedBy = s.SharedByUser!.Username,
                    SharedWithUserId = s.SharedWithUserId,
                    SharedWith = s.SharedWithUser!.Username,
                    SharedAt = s.SharedAt
                })
                .ToListAsync();
        }
    }
}