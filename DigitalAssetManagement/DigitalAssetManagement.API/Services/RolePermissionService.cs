using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class RolePermissionService : IRolePermissionService
    {
        private readonly ApplicationDbContext _context;

        public RolePermissionService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<RolePermissionDto?> AssignPermissionAsync(AssignPermissionDto dto)
        {
            var exists = await _context.RolePermissions
                .AnyAsync(rp => rp.RoleId == dto.RoleId &&
                                rp.PermissionId == dto.PermissionId);

            if (exists)
                return null;

            var rolePermission = new RolePermission
            {
                RoleId = dto.RoleId,
                PermissionId = dto.PermissionId
            };

            _context.RolePermissions.Add(rolePermission);
            await _context.SaveChangesAsync();

            var role = await _context.Roles
                .FirstOrDefaultAsync(r => r.RoleId == dto.RoleId);

            var permission = await _context.Permissions
                .FirstOrDefaultAsync(p => p.PermissionId == dto.PermissionId);

            return new RolePermissionDto
            {
                RolePermissionId = rolePermission.RolePermissionId,
                RoleId = rolePermission.RoleId,
                PermissionId = rolePermission.PermissionId,
                RoleName = role?.RoleName ?? string.Empty,
                PermissionName = permission?.PermissionName ?? string.Empty
            };
        }

        public async Task<bool> RemovePermissionAsync(int roleId, int permissionId)
        {
            var rolePermission = await _context.RolePermissions
                .FirstOrDefaultAsync(rp =>
                    rp.RoleId == roleId &&
                    rp.PermissionId == permissionId);

            if (rolePermission == null)
                return false;

            _context.RolePermissions.Remove(rolePermission);

            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<IEnumerable<RolePermissionDto>> GetPermissionsByRoleAsync(int roleId)
        {
            return await _context.RolePermissions
                .Where(rp => rp.RoleId == roleId)
                .Include(rp => rp.Role)
                .Include(rp => rp.Permission)
                .Select(rp => new RolePermissionDto
                {
                    RolePermissionId = rp.RolePermissionId,
                    RoleId = rp.RoleId,
                    PermissionId = rp.PermissionId,
                    RoleName = rp.Role != null ? rp.Role.RoleName : string.Empty,
                    PermissionName = rp.Permission != null ? rp.Permission.PermissionName : string.Empty
                })
                .ToListAsync();
        }

        public async Task<IEnumerable<PermissionDto>> GetAllPermissionsAsync()
        {
            return await _context.Permissions
                .Select(p => new PermissionDto
                {
                    PermissionId = p.PermissionId,
                    PermissionName = p.PermissionName
                })
                .ToListAsync();
        }

        public async Task<bool> CheckPermissionAsync(int roleId, string permissionName)
        {
            return await _context.RolePermissions
                .Include(rp => rp.Permission)
                .AnyAsync(rp =>
                    rp.RoleId == roleId &&
                    rp.Permission != null &&
                    rp.Permission.PermissionName == permissionName);
        }
    }
}