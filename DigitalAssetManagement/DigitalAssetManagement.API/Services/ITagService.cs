using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface ITagService
    {
        Task<TagResponseDto> CreateTagAsync(CreateTagDto dto);

        Task<IEnumerable<TagResponseDto>> GetAllTagsAsync(int userId, string roleName);

        Task<TagResponseDto?> GetTagByIdAsync(int id);

        Task<TagResponseDto?> UpdateTagAsync(int id, UpdateTagDto dto);

        Task<bool> DeleteTagAsync(int id);
    }
}