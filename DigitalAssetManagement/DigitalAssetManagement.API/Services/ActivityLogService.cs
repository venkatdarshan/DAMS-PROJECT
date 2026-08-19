using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class ActivityLogService : IActivityLogService
    {
        private readonly ApplicationDbContext _context;

        public ActivityLogService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ActivityLogDto>> GetAllAsync()
        {
            return await _context.ActivityLogs
                .Include(a => a.User)
                .OrderByDescending(a => a.CreatedAt)
                .Select(a => new ActivityLogDto
                {
                    ActivityLogId = a.ActivityLogId,
                    UserId = a.UserId,
                    FullName = a.User != null ? a.User.FullName : "Unknown",
                    Action = a.Action,
                    EntityName = a.EntityName,
                    EntityId = a.EntityId,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<IEnumerable<ActivityLogDto>> GetByUserAsync(int userId)
        {
            return await _context.ActivityLogs
                .Include(a => a.User)
                .Where(a => a.UserId == userId)
                .OrderByDescending(a => a.CreatedAt)
                .Select(a => new ActivityLogDto
                {
                    ActivityLogId = a.ActivityLogId,
                    UserId = a.UserId,
                    FullName = a.User != null ? a.User.FullName : "Unknown",
                    Action = a.Action,
                    EntityName = a.EntityName,
                    EntityId = a.EntityId,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<ActivityLogDto?> GetByIdAsync(int id)
        {
            var activity = await _context.ActivityLogs
                .Include(a => a.User)
                .FirstOrDefaultAsync(a => a.ActivityLogId == id);

            if (activity == null)
                return null;

            return new ActivityLogDto
            {
                ActivityLogId = activity.ActivityLogId,
                UserId = activity.UserId,
                FullName = activity.User != null ? activity.User.FullName : "Unknown",
                Action = activity.Action,
                EntityName = activity.EntityName,
                EntityId = activity.EntityId,
                CreatedAt = activity.CreatedAt
            };
        }

        public async Task<ActivityLogDto> CreateAsync(CreateActivityLogDto dto)
        {
            var activity = new ActivityLog
            {
                UserId = dto.UserId,
                Action = dto.Action,
                EntityName = dto.EntityName,
                EntityId = dto.EntityId,
                CreatedAt = DateTime.UtcNow
            };

            _context.ActivityLogs.Add(activity);
            await _context.SaveChangesAsync();

            var user = await _context.Users.FindAsync(dto.UserId);

            return new ActivityLogDto
            {
                ActivityLogId = activity.ActivityLogId,
                UserId = activity.UserId,
                FullName = user != null ? user.FullName : "Unknown",
                Action = activity.Action,
                EntityName = activity.EntityName,
                EntityId = activity.EntityId,
                CreatedAt = activity.CreatedAt
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var activity = await _context.ActivityLogs.FindAsync(id);

            if (activity == null)
                return false;

            _context.ActivityLogs.Remove(activity);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}