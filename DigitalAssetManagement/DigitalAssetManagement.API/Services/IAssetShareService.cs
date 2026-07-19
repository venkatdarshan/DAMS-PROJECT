using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IAssetShareService
    {
        Task<AssetShareDto> ShareAssetAsync(
            int sharedByUserId,
            CreateAssetShareDto dto);

        Task<IEnumerable<AssetShareDto>> GetSharedAssetsAsync(int userId);
    }
}