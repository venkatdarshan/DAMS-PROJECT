using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IRolePermissionService
    {
        Task<RolePermissionDto?> AssignPermissionAsync(AssignPermissionDto dto);

        Task<bool> RemovePermissionAsync(int roleId, int permissionId);

        Task<IEnumerable<RolePermissionDto>> GetPermissionsByRoleAsync(int roleId);

        Task<IEnumerable<PermissionDto>> GetAllPermissionsAsync();

        Task<bool> CheckPermissionAsync(int roleId, string permissionName);
    }
}