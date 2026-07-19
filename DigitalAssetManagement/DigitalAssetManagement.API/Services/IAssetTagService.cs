using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IAssetTagService
    {
        Task AssignTagAsync(AssignTagDto dto);

        Task RemoveTagAsync(int assetId, int tagId);

        Task<List<string>> GetTagsByAssetAsync(int assetId);
    }
}