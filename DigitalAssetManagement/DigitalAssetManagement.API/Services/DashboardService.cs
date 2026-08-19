using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs.Dashboard;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly ApplicationDbContext _context;

        public DashboardService(ApplicationDbContext context)
        {
            _context = context;
        }

        private IQueryable<Asset> FilterVisibleAssets(IQueryable<Asset> query, int userId, string role)
        {
            if (role == "Admin")
            {
                return query;
            }

            return query.Where(a =>
                a.UserId == userId ||
                a.Visibility == "Public" ||
                (a.Visibility == "Restricted" && a.RestrictedAssetUsers.Any(rau => rau.UserId == userId))
            );
        }

        public async Task<DashboardSummaryDto> GetSummaryAsync(int userId, string role)
        {
            var assetsQuery = _context.Assets.AsQueryable();
            assetsQuery = FilterVisibleAssets(assetsQuery, userId, role);
            var visibleAssetIds = await assetsQuery.Select(a => a.AssetId).ToListAsync();

            var foldersQuery = _context.Folders.AsQueryable();
            if (role != "Admin")
            {
                foldersQuery = foldersQuery.Where(f => f.UserId == userId);
            }

            return new DashboardSummaryDto
            {
                TotalAssets = visibleAssetIds.Count,
                TotalUsers = await _context.Users.CountAsync(),
                TotalCategories = await _context.Categories.CountAsync(),
                TotalTags = await _context.Tags.CountAsync(),
                TotalDownloads = await _context.AssetDownloads.CountAsync(d => visibleAssetIds.Contains(d.AssetId)),
                TotalShares = await _context.AssetShares.CountAsync(s => visibleAssetIds.Contains(s.AssetId)),
                TotalFavorites = await _context.Favorites.CountAsync(f => visibleAssetIds.Contains(f.AssetId)),
                TotalComments = await _context.Comments.CountAsync(c => visibleAssetIds.Contains(c.AssetId)),
                TotalFolders = await foldersQuery.CountAsync(),
                MyAssetsCount = await _context.Assets.CountAsync(a => a.UserId == userId),
                MyFavoritesCount = await _context.Favorites.CountAsync(f => f.UserId == userId),
                MyDownloadsCount = await _context.AssetDownloads.CountAsync(d => d.UserId == userId),
                SharedWithMeCount = await _context.AssetShares.CountAsync(s => s.SharedWithUserId == userId)
            };
        }

        public async Task<IEnumerable<CategoryChartDto>> GetAssetsByCategoryAsync(int userId, string role)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, role);

            return await query
                .Include(a => a.Category)
                .GroupBy(a => a.Category != null ? a.Category.CategoryName : "General")
                .Select(g => new CategoryChartDto
                {
                    Category = g.Key,
                    Count = g.Count()
                })
                .ToListAsync();
        }

        public async Task<IEnumerable<FileTypeChartDto>> GetAssetsByFileTypeAsync(int userId, string role)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, role);

            return await query
                .GroupBy(a => a.FileType)
                .Select(g => new FileTypeChartDto
                {
                    FileType = g.Key,
                    Count = g.Count()
                })
                .ToListAsync();
        }

        public async Task<IEnumerable<MonthlyUploadDto>> GetMonthlyUploadsAsync(int userId, string role)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, role);

            return await query
                .GroupBy(a => new { a.UploadedAt.Year, a.UploadedAt.Month })
                .OrderBy(g => g.Key.Year)
                .ThenBy(g => g.Key.Month)
                .Select(g => new MonthlyUploadDto
                {
                    Month = $"{g.Key.Month}/{g.Key.Year}",
                    Count = g.Count()
                })
                .ToListAsync();
        }

        public async Task<StorageUsageDto> GetStorageUsageAsync(int userId, string role)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, role);

            long usedStorage = await query.SumAsync(a => (long?)a.FileSize) ?? 0;
            long totalStorage = 214748364800; // 200 GB

            return new StorageUsageDto
            {
                UsedStorage = usedStorage,
                TotalStorage = totalStorage,
                UsagePercentage = totalStorage == 0
                    ? 0
                    : Math.Round((double)usedStorage / totalStorage * 100, 2)
            };
        }

        public async Task<IEnumerable<RecentAssetDto>> GetRecentAssetsAsync(int userId, string role, int count = 5)
        {
            var query = _context.Assets.AsQueryable();
            query = FilterVisibleAssets(query, userId, role);

            return await query
                .Include(a => a.User)
                .OrderByDescending(a => a.UploadedAt)
                .Take(count)
                .Select(a => new RecentAssetDto
                {
                    AssetId = a.AssetId,
                    Title = a.Title,
                    FileType = a.FileType,
                    UploadedAt = a.UploadedAt,
                    FileSize = a.FileSize,
                    UploadedBy = a.User != null ? a.User.FullName : "Unknown"
                })
                .ToListAsync();
        }

        public async Task<object> GetDashboardFavoritesAsync(int userId)
        {
            var favorites = await _context.Favorites
                .Include(f => f.Asset)
                    .ThenInclude(a => a.Category)
                .Include(f => f.Asset)
                    .ThenInclude(a => a.User)
                .Where(f => f.UserId == userId)
                .ToListAsync();

            var favoriteAssets = favorites.Select(f => new
            {
                assetId = f.AssetId,
                title = f.Asset.Title,
                fileName = f.Asset.FileName,
                fileType = f.Asset.FileType,
                fileSize = f.Asset.FileSize,
                categoryName = f.Asset.Category != null ? f.Asset.Category.CategoryName : "General",
                uploadedBy = f.Asset.User != null ? f.Asset.User.FullName : "Unknown",
                uploadedAt = f.Asset.UploadedAt
            }).ToList();

            var recentlyFavorited = favorites
                .OrderByDescending(f => f.FavoriteId)
                .Take(5)
                .Select(f => new
                {
                    assetId = f.AssetId,
                    title = f.Asset.Title,
                    fileType = f.Asset.FileType,
                    uploadedAt = f.Asset.UploadedAt
                }).ToList();

            var favoriteAssetIds = favorites.Select(f => f.AssetId).ToList();
            var downloadCounts = await _context.AssetDownloads
                .Where(d => favoriteAssetIds.Contains(d.AssetId))
                .GroupBy(d => d.AssetId)
                .Select(g => new { AssetId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(g => g.AssetId, g => g.Count);

            var mostAccessedFavorites = favorites
                .Select(f => new
                {
                    assetId = f.AssetId,
                    title = f.Asset.Title,
                    fileType = f.Asset.FileType,
                    accessCount = downloadCounts.ContainsKey(f.AssetId) ? downloadCounts[f.AssetId] : 0
                })
                .OrderByDescending(x => x.accessCount)
                .Take(5)
                .ToList();

            return new
            {
                favoriteAssets,
                recentlyFavorited,
                mostAccessedFavorites
            };
        }
    }
}