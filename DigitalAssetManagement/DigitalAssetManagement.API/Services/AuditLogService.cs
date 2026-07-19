using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class AuditLogService : IAuditLogService
    {
        private readonly ApplicationDbContext _context;

        public AuditLogService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<AuditLogDto>> GetAllAsync()
        {
            return await _context.AuditLogs
                .Select(a => new AuditLogDto
                {
                    AuditLogId = a.AuditLogId,
                    UserId = a.UserId,
                    Operation = a.Operation,
                    TableName = a.TableName,
                    RecordId = a.RecordId,
                    OldValues = a.OldValues,
                    NewValues = a.NewValues,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<AuditLogDto?> GetByIdAsync(int id)
        {
            var audit = await _context.AuditLogs.FindAsync(id);

            if (audit == null)
                return null;

            return new AuditLogDto
            {
                AuditLogId = audit.AuditLogId,
                UserId = audit.UserId,
                Operation = audit.Operation,
                TableName = audit.TableName,
                RecordId = audit.RecordId,
                OldValues = audit.OldValues,
                NewValues = audit.NewValues,
                CreatedAt = audit.CreatedAt
            };
        }

        public async Task<AuditLogDto> CreateAsync(CreateAuditLogDto dto)
        {
            var audit = new AuditLog
            {
                UserId = dto.UserId,
                Operation = dto.Operation,
                TableName = dto.TableName,
                RecordId = dto.RecordId,
                OldValues = dto.OldValues,
                NewValues = dto.NewValues,
                CreatedAt = DateTime.UtcNow
            };

            _context.AuditLogs.Add(audit);
            await _context.SaveChangesAsync();

            return new AuditLogDto
            {
                AuditLogId = audit.AuditLogId,
                UserId = audit.UserId,
                Operation = audit.Operation,
                TableName = audit.TableName,
                RecordId = audit.RecordId,
                OldValues = audit.OldValues,
                NewValues = audit.NewValues,
                CreatedAt = audit.CreatedAt
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var audit = await _context.AuditLogs.FindAsync(id);

            if (audit == null)
                return false;

            _context.AuditLogs.Remove(audit);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}