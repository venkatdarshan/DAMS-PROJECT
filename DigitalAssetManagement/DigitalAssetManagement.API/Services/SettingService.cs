using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class SettingService : ISettingService
    {
        private readonly ApplicationDbContext _context;

        public SettingService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Setting>> GetAllAsync()
        {
            return await _context.Settings
                .OrderBy(s => s.SettingKey)
                .ToListAsync();
        }

        public async Task<Setting?> GetByIdAsync(int id)
        {
            return await _context.Settings.FindAsync(id);
        }

        public async Task<Setting> CreateAsync(SettingDto dto)
        {
            var setting = new Setting
            {
                SettingKey = dto.SettingKey,
                SettingValue = dto.SettingValue,
                Description = dto.Description,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Settings.Add(setting);
            await _context.SaveChangesAsync();

            return setting;
        }

        public async Task<Setting?> UpdateAsync(int id, SettingDto dto)
        {
            var setting = await _context.Settings.FindAsync(id);

            if (setting == null)
                return null;

            setting.SettingKey = dto.SettingKey;
            setting.SettingValue = dto.SettingValue;
            setting.Description = dto.Description;
            setting.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return setting;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var setting = await _context.Settings.FindAsync(id);

            if (setting == null)
                return false;

            _context.Settings.Remove(setting);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}