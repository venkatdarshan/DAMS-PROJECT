using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IActivityLogService
    {
        Task<IEnumerable<ActivityLogDto>> GetAllAsync();

        Task<IEnumerable<ActivityLogDto>> GetByUserAsync(int userId);

        Task<ActivityLogDto?> GetByIdAsync(int id);

        Task<ActivityLogDto> CreateAsync(CreateActivityLogDto dto);

        Task<bool> DeleteAsync(int id);
    }
}