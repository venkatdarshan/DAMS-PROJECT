using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class UserService : IUserService
    {
        private readonly ApplicationDbContext _context;

        public UserService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<UserDto>> GetAllUsersAsync(string? search, string? role, bool? isActive)
        {
            var query = _context.Users
                .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                .AsQueryable();

            if (!string.IsNullOrEmpty(search))
            {
                var s = search.ToLower();
                query = query.Where(u => u.FullName.ToLower().Contains(s) || 
                                         u.Email.ToLower().Contains(s) || 
                                         u.Username.ToLower().Contains(s));
            }

            if (isActive.HasValue)
            {
                query = query.Where(u => u.IsActive == isActive.Value);
            }

            var users = await query.ToListAsync();

            var userDtos = users.Select(u => new UserDto
            {
                UserId = u.UserId,
                FullName = u.FullName,
                Username = u.Username,
                Email = u.Email,
                Role = u.UserRoles.Select(ur => ur.Role.RoleName).FirstOrDefault() ?? "User",
                IsActive = u.IsActive,
                LastLogin = u.LastLogin,
                CreatedAt = u.CreatedAt
            });

            if (!string.IsNullOrEmpty(role) && role != "All Roles")
            {
                userDtos = userDtos.Where(u => u.Role.Equals(role, StringComparison.OrdinalIgnoreCase));
            }

            return userDtos;
        }

        public async Task<UserDto?> GetUserByIdAsync(int id)
        {
            var user = await _context.Users
                .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.UserId == id);

            if (user == null) return null;

            return new UserDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Username = user.Username,
                Email = user.Email,
                Role = user.UserRoles.Select(ur => ur.Role.RoleName).FirstOrDefault() ?? "User",
                IsActive = user.IsActive,
                LastLogin = user.LastLogin,
                CreatedAt = user.CreatedAt
            };
        }

        public async Task<UserDto?> CreateUserAsync(CreateUserDto dto)
        {
            // check email/username uniqueness
            var emailExists = await _context.Users.AnyAsync(u => u.Email == dto.Email);
            if (emailExists) return null;

            var usernameExists = await _context.Users.AnyAsync(u => u.Username == dto.Username);
            if (usernameExists) return null;

            var user = new User
            {
                FullName = dto.FullName,
                Username = dto.Username,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                IsActive = dto.IsActive,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == dto.Role);
            if (role == null)
            {
                // Create role if doesn't exist
                role = new Role { RoleName = dto.Role };
                _context.Roles.Add(role);
                await _context.SaveChangesAsync();
            }

            _context.UserRoles.Add(new UserRole
            {
                UserId = user.UserId,
                RoleId = role.RoleId
            });

            await _context.SaveChangesAsync();

            return new UserDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Username = user.Username,
                Email = user.Email,
                Role = dto.Role,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt
            };
        }

        public async Task<UserDto?> UpdateUserAsync(int id, UpdateUserDto dto)
        {
            var user = await _context.Users
                .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.UserId == id);

            if (user == null) return null;

            // Check uniqueness for email/username if changed
            if (user.Email != dto.Email && await _context.Users.AnyAsync(u => u.Email == dto.Email)) return null;
            if (user.Username != dto.Username && await _context.Users.AnyAsync(u => u.Username == dto.Username)) return null;

            user.FullName = dto.FullName;
            user.Username = dto.Username;
            user.Email = dto.Email;
            user.IsActive = dto.IsActive;

            // Update role
            var currentRole = user.UserRoles.FirstOrDefault();
            var targetRole = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == dto.Role);

            if (targetRole == null)
            {
                targetRole = new Role { RoleName = dto.Role };
                _context.Roles.Add(targetRole);
                await _context.SaveChangesAsync();
            }

            if (currentRole == null)
            {
                _context.UserRoles.Add(new UserRole
                {
                    UserId = user.UserId,
                    RoleId = targetRole.RoleId
                });
            }
            else if (currentRole.RoleId != targetRole.RoleId)
            {
                _context.UserRoles.Remove(currentRole);
                _context.UserRoles.Add(new UserRole
                {
                    UserId = user.UserId,
                    RoleId = targetRole.RoleId
                });
            }

            await _context.SaveChangesAsync();

            return new UserDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Username = user.Username,
                Email = user.Email,
                Role = dto.Role,
                IsActive = user.IsActive,
                LastLogin = user.LastLogin,
                CreatedAt = user.CreatedAt
            };
        }

        public async Task<bool> DeleteUserAsync(int id, int adminUserId)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return false;

            // 1. Reassign folders to Admin (adminUserId)
            var folders = await _context.Folders.Where(f => f.UserId == id).ToListAsync();
            foreach (var folder in folders)
            {
                folder.UserId = adminUserId;
            }

            // 2. Reassign assets to Admin (adminUserId)
            var assets = await _context.Assets.Where(a => a.UserId == id).ToListAsync();
            foreach (var asset in assets)
            {
                asset.UserId = adminUserId;
            }

            // 3. Remove all activity logs of the user
            var activityLogs = await _context.ActivityLogs.Where(al => al.UserId == id).ToListAsync();
            _context.ActivityLogs.RemoveRange(activityLogs);

            // 4. Remove all audit logs of the user
            var auditLogs = await _context.AuditLogs.Where(al => al.UserId == id).ToListAsync();
            _context.AuditLogs.RemoveRange(auditLogs);

            // 5. Remove all comments of the user
            var comments = await _context.Comments.Where(c => c.UserId == id).ToListAsync();
            _context.Comments.RemoveRange(comments);

            // 6. Remove all password reset tokens of the user
            var resetTokens = await _context.PasswordResetTokens.Where(t => t.UserId == id).ToListAsync();
            _context.PasswordResetTokens.RemoveRange(resetTokens);

            // 7. Remove all notifications of the user
            var notifications = await _context.Notifications.Where(n => n.UserId == id).ToListAsync();
            _context.Notifications.RemoveRange(notifications);

            // 8. Remove all favorites of the user
            var favorites = await _context.Favorites.Where(f => f.UserId == id).ToListAsync();
            _context.Favorites.RemoveRange(favorites);

            // 9. Remove all restricted asset permissions mapped for this user
            var restrictedMaps = await _context.RestrictedAssetUsers.Where(rau => rau.UserId == id).ToListAsync();
            _context.RestrictedAssetUsers.RemoveRange(restrictedMaps);

            // 10. Remove all chat history of the user
            var chats = await _context.ChatHistories.Where(c => c.UserId == id).ToListAsync();
            _context.ChatHistories.RemoveRange(chats);

            // 11. Remove all shares initiated by or shared with this user
            var shares = await _context.AssetShares.Where(s => s.SharedByUserId == id || s.SharedWithUserId == id).ToListAsync();
            _context.AssetShares.RemoveRange(shares);

            // 12. Remove all asset download logs of the user
            var downloads = await _context.AssetDownloads.Where(ad => ad.UserId == id).ToListAsync();
            _context.AssetDownloads.RemoveRange(downloads);

            // 13. Remove user roles mapping
            var userRoles = await _context.UserRoles.Where(ur => ur.UserId == id).ToListAsync();
            _context.UserRoles.RemoveRange(userRoles);

            await _context.SaveChangesAsync();

            // 14. Remove user entity
            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ResetPasswordAsync(int id, string newPassword)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return false;

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<UserStatsDto> GetUserStatsAsync()
        {
            var totalUsers = await _context.Users.CountAsync();
            var rolesCount = await _context.Roles.CountAsync();
            var activeUsers = await _context.Users.CountAsync(u => u.IsActive);
            var inactiveUsers = totalUsers - activeUsers;

            return new UserStatsDto
            {
                TotalUsers = totalUsers,
                RolesCount = rolesCount,
                ActiveUsers = activeUsers,
                InactiveUsers = inactiveUsers
            };
        }

        public async Task<IEnumerable<string>> GetRolesAsync()
        {
            return await _context.Roles.Select(r => r.RoleName).ToListAsync();
        }
    }
}
