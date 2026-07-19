using DigitalAssetManagement.API.DTOs.Dashboard;

namespace DigitalAssetManagement.API.Services
{
    public interface IDashboardService
    {
        Task<DashboardSummaryDto> GetSummaryAsync(int userId, string role);

        Task<IEnumerable<CategoryChartDto>> GetAssetsByCategoryAsync(int userId, string role);

        Task<IEnumerable<FileTypeChartDto>> GetAssetsByFileTypeAsync(int userId, string role);

        Task<IEnumerable<MonthlyUploadDto>> GetMonthlyUploadsAsync(int userId, string role);

        Task<StorageUsageDto> GetStorageUsageAsync(int userId, string role);

        Task<IEnumerable<RecentAssetDto>> GetRecentAssetsAsync(int userId, string role, int count = 5);

        Task<object> GetDashboardFavoritesAsync(int userId);
    }
}