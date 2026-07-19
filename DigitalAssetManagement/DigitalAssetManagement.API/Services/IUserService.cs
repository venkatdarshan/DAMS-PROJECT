using System.Collections.Generic;
using System.Threading.Tasks;
using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IUserService
    {
        Task<IEnumerable<UserDto>> GetAllUsersAsync(string? search, string? role, bool? isActive);
        Task<UserDto?> GetUserByIdAsync(int id);
        Task<UserDto?> CreateUserAsync(CreateUserDto dto);
        Task<UserDto?> UpdateUserAsync(int id, UpdateUserDto dto);
        Task<bool> DeleteUserAsync(int id, int adminUserId);
        Task<bool> ResetPasswordAsync(int id, string newPassword);
        Task<UserStatsDto> GetUserStatsAsync();
        Task<IEnumerable<string>> GetRolesAsync();
    }
}
