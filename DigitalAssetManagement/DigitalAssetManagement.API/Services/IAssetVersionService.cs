using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IAssetVersionService
    {
        Task<AssetVersionDto> CreateVersionAsync(CreateAssetVersionDto dto);

        Task<List<AssetVersionDto>> GetVersionsByAssetIdAsync(int assetId);

        Task<bool> RestoreVersionAsync(int versionId, int userId);

        Task<bool> DeleteVersionAsync(int versionId);
    }
}