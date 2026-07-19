using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IAssetDownloadService
    {
        Task<AssetDownloadDto> DownloadAssetAsync(int assetId, int userId, string? ipAddress);

        Task<IEnumerable<AssetDownloadDto>> GetAllDownloadsAsync();

        Task<IEnumerable<AssetDownloadDto>> GetDownloadsByAssetAsync(int assetId);

        Task<IEnumerable<AssetDownloadDto>> GetDownloadsByUserAsync(int userId);
    }
}