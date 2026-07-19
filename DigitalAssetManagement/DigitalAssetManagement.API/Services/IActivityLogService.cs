using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IActivityLogService
    {
        Task<IEnumerable<ActivityLogDto>> GetAllAsync();

        Task<ActivityLogDto?> GetByIdAsync(int id);

        Task<ActivityLogDto> CreateAsync(CreateActivityLogDto dto);

        Task<bool> DeleteAsync(int id);
    }
}