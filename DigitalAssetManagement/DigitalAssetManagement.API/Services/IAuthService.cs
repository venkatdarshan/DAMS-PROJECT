using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;

namespace DigitalAssetManagement.API.Services
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterDto registerDto);

        Task<AuthResponseDto> LoginAsync(LoginDto loginDto);

        Task<bool> ForgotPasswordAsync(ForgotPasswordDto dto);

        Task<bool> ResetPasswordAsync(ResetPasswordDto dto);

        Task<bool> ChangePasswordAsync(int userId, ChangePasswordDto dto);

        Task<AuthResponseDto> GoogleLoginAsync(GoogleLoginDto dto);
    }
}