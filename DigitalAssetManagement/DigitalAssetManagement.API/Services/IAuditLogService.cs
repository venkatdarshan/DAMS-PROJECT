using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IAuditLogService
    {
        Task<IEnumerable<AuditLogDto>> GetAllAsync();

        Task<AuditLogDto?> GetByIdAsync(int id);

        Task<AuditLogDto> CreateAsync(CreateAuditLogDto dto);

        Task<bool> DeleteAsync(int id);
    }
}