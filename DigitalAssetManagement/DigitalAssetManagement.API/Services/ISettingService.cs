using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;

namespace DigitalAssetManagement.API.Services
{
    public interface ISettingService
    {
        Task<IEnumerable<Setting>> GetAllAsync();
        Task<Setting?> GetByIdAsync(int id);
        Task<Setting> CreateAsync(SettingDto dto);
        Task<Setting?> UpdateAsync(int id, SettingDto dto);
        Task<bool> DeleteAsync(int id);
    }
}