using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IAssetShareService
    {
        Task<AssetShareDto> ShareAssetAsync(
            int sharedByUserId,
            CreateAssetShareDto dto);

        Task<IEnumerable<AssetShareDto>> GetSharedAssetsAsync(int userId);

        Task<IEnumerable<AssetShareDto>> GetSentAssetsAsync(int userId);

        Task<AssetShareDto?> UpdateShareAsync(int shareId, int currentUserId, UpdateAssetShareDto dto);

        Task<bool> RevokeShareAsync(int shareId, int currentUserId);

        Task<bool> DeleteShareAsync(int shareId, int currentUserId);
    }
}