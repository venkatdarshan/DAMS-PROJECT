using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs.Favorites;
using DigitalAssetManagement.API.Interfaces;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class FavoriteService : IFavoriteService
    {
        private readonly ApplicationDbContext _context;

        public FavoriteService(ApplicationDbContext context)
        {
            _context = context;
        }

        // Add Favorite
        public async Task<FavoriteDto> AddFavoriteAsync(int userId, CreateFavoriteDto dto)
        {
            // Check Asset Exists
            var asset = await _context.Assets
                .Include(a => a.Category)
                .FirstOrDefaultAsync(a => a.AssetId == dto.AssetId);

            if (asset == null)
                throw new Exception("Asset not found.");

            // Prevent Duplicate Favorites
            var exists = await _context.Favorites.AnyAsync(f =>
                f.UserId == userId &&
                f.AssetId == dto.AssetId);

            if (exists)
                throw new Exception("Asset is already in favorites.");

            var favorite = new Favorite
            {
                UserId = userId,
                AssetId = dto.AssetId
            };

            _context.Favorites.Add(favorite);

            // Log activity: Added Favorite
            var log = new ActivityLog
            {
                UserId = userId,
                Action = "Added Favorite",
                EntityName = "Asset",
                EntityId = dto.AssetId,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(log);

            await _context.SaveChangesAsync();

            return new FavoriteDto
            {
                FavoriteId = favorite.FavoriteId,
                AssetId = asset.AssetId,
                Title = asset.Title,
                FileName = asset.FileName,
                FileType = asset.FileType,
                CategoryName = asset.Category?.CategoryName,
                FolderName = asset.Folder?.FolderName,
                AddedDate = asset.UploadedAt
            };
        }

        // Get Favorites
        public async Task<IEnumerable<FavoriteDto>> GetFavoritesAsync(int userId)
        {
            return await _context.Favorites
                .Where(f => f.UserId == userId)
                .Include(f => f.Asset)
                    .ThenInclude(a => a.Category)
                .Include(f => f.Asset)
                    .ThenInclude(a => a.Folder)
                .Select(f => new FavoriteDto
                {
                    FavoriteId = f.FavoriteId,
                    AssetId = f.Asset.AssetId,
                    Title = f.Asset.Title,
                    FileName = f.Asset.FileName,
                    FileType = f.Asset.FileType,
                    CategoryName = f.Asset.Category != null ? f.Asset.Category.CategoryName : null,
                    FolderName = f.Asset.Folder != null ? f.Asset.Folder.FolderName : null,
                    AddedDate = f.Asset.UploadedAt
                })
                .ToListAsync();
        }

        // Remove Favorite
        public async Task<bool> RemoveFavoriteAsync(int userId, int assetId)
        {
            var favorite = await _context.Favorites.FirstOrDefaultAsync(f =>
                f.UserId == userId &&
                f.AssetId == assetId);

            if (favorite == null)
                return false;

            _context.Favorites.Remove(favorite);

            // Log activity: Removed Favorite
            var log = new ActivityLog
            {
                UserId = userId,
                Action = "Removed Favorite",
                EntityName = "Asset",
                EntityId = assetId,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(log);

            await _context.SaveChangesAsync();

            return true;
        }
    }
}