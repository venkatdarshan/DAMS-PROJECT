using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DigitalAssetManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        // ===========================
        // Register
        // ===========================
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            var result = await _authService.RegisterAsync(dto);

            if (!result.Success)
                return BadRequest(result);

            return Ok(result);
        }

        // ===========================
        // Login
        // ===========================
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var result = await _authService.LoginAsync(dto);

            if (!result.Success)
                return Unauthorized(result);

            return Ok(result);
        }

        // ===========================
        // Forgot Password
        // ===========================
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword(ForgotPasswordDto dto)
        {
            try
            {
                var result = await _authService.ForgotPasswordAsync(dto);

                if (!result)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "Email not found."
                    });
                }

                return Ok(new
                {
                    Success = true,
                    Message = "Password reset token generated successfully."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Success = false,
                    Message = ex.Message
                });
            }
        }

        // ===========================
        // Reset Password
        // ===========================
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword(ResetPasswordDto dto)
        {
            var result = await _authService.ResetPasswordAsync(dto);

            if (!result)
            {
                return BadRequest(new
                {
                    Success = false,
                    Message = "Invalid or expired token."
                });
            }

            return Ok(new
            {
                Success = true,
                Message = "Password reset successfully."
            });
        }

        // ===========================
        // Change Password
        // ===========================
        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            var result = await _authService.ChangePasswordAsync(userId, dto);

            if (!result)
            {
                return BadRequest(new
                {
                    Success = false,
                    Message = "Current password is incorrect."
                });
            }

            return Ok(new
            {
                Success = true,
                Message = "Password changed successfully."
            });
        }

        // ===========================
        // Google Login
        // ===========================
        [HttpPost("google-login")]
        public async Task<IActionResult> GoogleLogin(GoogleLoginDto dto)
        {
            var result = await _authService.GoogleLoginAsync(dto);

            if (!result.Success)
                return BadRequest(result);

            return Ok(result);
        }
    }
}