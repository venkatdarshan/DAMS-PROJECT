using BCrypt.Net;
using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using Google.Apis.Auth;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace DigitalAssetManagement.API.Services
{
    public class AuthService : IAuthService
    {

        private readonly ApplicationDbContext _context;
        private readonly IJwtService _jwtService;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;
        private readonly ILogger<AuthService> _logger;

        public AuthService(
            ApplicationDbContext context,
            IJwtService jwtService,
            IConfiguration configuration,
            IEmailService emailService,
            ILogger<AuthService> logger)
        {
            _context = context;
            _jwtService = jwtService;
            _configuration = configuration;
            _emailService = emailService;
            _logger = logger;
        }



        // =========================
        // Register
        // =========================

        public async Task<AuthResponseDto> RegisterAsync(
            RegisterDto registerDto)
        {

            var emailExists =
                await _context.Users
                .AnyAsync(u => u.Email == registerDto.Email);


            if (emailExists)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Email already exists."
                };
            }



            var usernameExists =
                await _context.Users
                .AnyAsync(u => u.Username == registerDto.Username);



            if (usernameExists)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Username already exists."
                };
            }



            var user = new User
            {
                FullName = registerDto.FullName,

                Username = registerDto.Username,

                Email = registerDto.Email,

                PasswordHash =
                    BCrypt.Net.BCrypt.HashPassword(
                        registerDto.Password),

                CreatedAt = DateTime.UtcNow
            };



            _context.Users.Add(user);

            await _context.SaveChangesAsync();




            var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == "User");
            if (role == null)
            {
                role = new Role { RoleName = "User" };
                _context.Roles.Add(role);
                await _context.SaveChangesAsync();
            }

            _context.UserRoles.Add(
                new UserRole
                {
                    UserId = user.UserId,
                    RoleId = role.RoleId
                });

            await _context.SaveChangesAsync();
            string roleName = role.RoleName;





            var token =
                _jwtService.GenerateToken(
                    user,
                    roleName);



            return new AuthResponseDto
            {

                Success = true,

                Message = "Registration successful.",

                Token = token,

                UserId = user.UserId,

                FullName = user.FullName,

                Username = user.Username,

                Email = user.Email,

                Role = roleName

            };

        }







        // =========================
        // Login
        // =========================


        public async Task<AuthResponseDto> LoginAsync(
            LoginDto loginDto)
        {
            _logger.LogInformation("Attempting login for email: {Email}", loginDto.Email);

            var user = await _context.Users
                .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.Email == loginDto.Email);

            if (user == null)
            {
                _logger.LogWarning("Login failed: User not found for email {Email}", loginDto.Email);
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Email not found."
                };
            }

            if (!user.IsActive)
            {
                _logger.LogWarning("Login failed: User account {Email} is inactive.", loginDto.Email);
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Account is deactivated. Please contact support."
                };
            }

            bool passwordValid = false;
            try
            {
                passwordValid = BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Login failed: Invalid password hash format for user {Email}", loginDto.Email);
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Invalid password hash format."
                };
            }

            if (!passwordValid)
            {
                _logger.LogWarning("Login failed: Incorrect password for email {Email}", loginDto.Email);
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Incorrect password."
                };
            }

            string roleName = user.UserRoles
                .Select(x => x.Role.RoleName)
                .FirstOrDefault() ?? "User";

            string token = string.Empty;
            try
            {
                token = _jwtService.GenerateToken(user, roleName);
                if (string.IsNullOrEmpty(token))
                {
                    throw new Exception("Generated token was empty.");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Login failed: JWT generation failed for user {Email}", loginDto.Email);
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "JWT generation failed."
                };
            }

            _logger.LogInformation("User logged in successfully: {Email}", loginDto.Email);

            return new AuthResponseDto
            {
                Success = true,
                Message = "Login successful.",
                Token = token,
                UserId = user.UserId,
                FullName = user.FullName,
                Username = user.Username,
                Email = user.Email,
                Role = roleName

            };


        }








        // =========================
        // Forgot Password
        // =========================


        public async Task<bool> ForgotPasswordAsync(
            ForgotPasswordDto dto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(x => x.Email == dto.Email);

            if (user == null)
                return false;

            // Generate a 6-digit numeric OTP
            var token = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();

            _logger.LogInformation("Password reset OTP generated for user {Email} is: {Otp}", user.Email, token);

            var resetToken = new PasswordResetToken
            {
                UserId = user.UserId,
                Token = token,
                ExpiryTime = DateTime.UtcNow.AddMinutes(30),
                IsUsed = false
            };

            _context.PasswordResetTokens.Add(resetToken);
            await _context.SaveChangesAsync();

            var resetUrl = $"http://localhost:3000/reset-password?token={token}";
            var subject = "Reset Your Password - Digital Asset Management System";
            var body = $@"
                <h2>Password Reset Request</h2>
                <p>Hello {user.FullName},</p>
                <p>We received a request to reset the password for your account.</p>
                <p>Your 6-digit password reset OTP code is:</p>
                <h1 style='font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #0f766e; margin: 20px 0;'>{token}</h1>
                <p>Click the link below to go to the password reset page and enter this OTP code along with your new password:</p>
                <p style='margin: 20px 0;'><a href='{resetUrl}' style='background-color: #0f766e; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;'>Reset Password Page</a></p>
                <p>This OTP code is valid for <strong>30 minutes</strong>. If you did not make this request, you can safely ignore this email.</p>
                <hr/>
                <p style='font-size: 0.8rem; color: #64748b;'>Digital Asset Management System</p>";

            try
            {
                await _emailService.SendEmailAsync(user.Email, subject, body);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send password reset email via SMTP for user {Email}", user.Email);

                var smtpPassword = _configuration["EmailSettings:Password"];
                var envName = _configuration["ASPNETCORE_ENVIRONMENT"];
                bool isDev = envName == "Development"
                    || string.IsNullOrEmpty(smtpPassword)
                    || smtpPassword == "YOUR_GMAIL_APP_PASSWORD";

                if (isDev)
                {
                    _logger.LogWarning("SMTP delivery failed in Development mode. Password Reset OTP for user {Email} is: [{Otp}]. Use this OTP code on the reset page.", user.Email, token);
                    return true;
                }

                // Delete the token in Production if email sending fails so they can retry
                _context.PasswordResetTokens.Remove(resetToken);
                await _context.SaveChangesAsync();
                throw new Exception("Failed to send reset email via SMTP: " + ex.Message);
            }

            return true;
        }









        // =========================
        // Reset Password
        // =========================


        public async Task<bool> ResetPasswordAsync(
            ResetPasswordDto dto)
        {
            var resetToken = await _context.PasswordResetTokens
                .Include(x => x.User)
                .FirstOrDefaultAsync(x => x.Token == dto.Token && !x.IsUsed);

            if (resetToken == null)
                return false;

            if (resetToken.ExpiryTime < DateTime.UtcNow)
                return false;

            resetToken.User.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);

            _context.PasswordResetTokens.Remove(resetToken);
            await _context.SaveChangesAsync();

            return true;
        }








        // =========================
        // Change Password
        // =========================


        public async Task<bool> ChangePasswordAsync(
            int userId,
            ChangePasswordDto dto)
        {


            var user =
                await _context.Users
                .FirstOrDefaultAsync(
                    x => x.UserId == userId);




            if (user == null)
                return false;





            bool valid =
                BCrypt.Net.BCrypt.Verify(
                    dto.CurrentPassword,
                    user.PasswordHash);





            if (!valid)
                return false;






            user.PasswordHash =
                BCrypt.Net.BCrypt.HashPassword(
                    dto.NewPassword);





            await _context.SaveChangesAsync();




            return true;


        }

        public async Task<AuthResponseDto> GoogleLoginAsync(GoogleLoginDto dto)
        {
            try
            {
                string email;
                string fullName;
                string googleId;
                string? profileImage;
                bool emailVerified;

                if (dto.IdToken.StartsWith("MOCK_GOOGLE_TOKEN_"))
                {
                    var environmentName = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT");
                    var clientId = _configuration["Google:ClientId"];
                    bool isMockAllowed = environmentName == "Development" || string.IsNullOrEmpty(clientId) || clientId == "YOUR_GOOGLE_CLIENT_ID";

                    if (!isMockAllowed)
                    {
                        return new AuthResponseDto
                        {
                            Success = false,
                            Message = "Mock authentication is only permitted in development mode or when Google Client ID is unconfigured."
                        };
                    }

                    email = dto.IdToken.Replace("MOCK_GOOGLE_TOKEN_", "");
                    fullName = email.Split('@')[0];
                    googleId = $"MOCK_{fullName}";
                    profileImage = null;
                    emailVerified = true;
                }
                else
                {
                    var validationSettings = new GoogleJsonWebSignature.ValidationSettings();
                    var clientId = _configuration["Google:ClientId"];
                    if (!string.IsNullOrEmpty(clientId) && clientId != "YOUR_GOOGLE_CLIENT_ID")
                    {
                        validationSettings.Audience = new[] { clientId };
                    }

                    // Validate the Google ID Token
                    var payload = await GoogleJsonWebSignature.ValidateAsync(dto.IdToken, validationSettings);
                    if (payload == null)
                    {
                        return new AuthResponseDto
                        {
                            Success = false,
                            Message = "Invalid Google ID token payload."
                        };
                    }

                    email = payload.Email;
                    fullName = payload.Name ?? email.Split('@')[0];
                    googleId = payload.Subject;
                    profileImage = payload.Picture;
                    emailVerified = payload.EmailVerified;
                }

                var user = await _context.Users
                    .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                    .FirstOrDefaultAsync(u => u.Email == email || u.GoogleId == googleId);

                string roleName = "User";

                if (user == null)
                {
                    // Generate a unique username based on email
                    var baseUsername = email.Split('@')[0];
                    var username = baseUsername;
                    var count = 1;
                    while (await _context.Users.AnyAsync(u => u.Username == username))
                    {
                        username = $"{baseUsername}{count++}";
                    }

                    user = new User
                    {
                        FullName = fullName,
                        Username = username,
                        Email = email,
                        GoogleId = googleId,
                        LoginProvider = "Google",
                        ProfileImage = profileImage,
                        EmailVerified = emailVerified,
                        CreatedAt = DateTime.UtcNow,
                        CreatedDate = DateTime.UtcNow,
                        LastLogin = DateTime.UtcNow,
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString()) // secure random password hash
                    };

                    _context.Users.Add(user);
                    await _context.SaveChangesAsync();

                    var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == "User");
                    if (role == null)
                    {
                        role = new Role { RoleName = "User" };
                        _context.Roles.Add(role);
                        await _context.SaveChangesAsync();
                    }

                    _context.UserRoles.Add(new UserRole
                    {
                        UserId = user.UserId,
                        RoleId = role.RoleId
                    });
                    await _context.SaveChangesAsync();
                    roleName = role.RoleName;
                }
                else
                {
                    // Update user's Google info and last login details
                    if (string.IsNullOrEmpty(user.GoogleId))
                    {
                        user.GoogleId = googleId;
                        user.LoginProvider = "Google";
                        user.EmailVerified = emailVerified;
                    }
                    if (!string.IsNullOrEmpty(profileImage))
                    {
                        user.ProfileImage = profileImage;
                    }
                    user.LastLogin = DateTime.UtcNow;
                    await _context.SaveChangesAsync();

                    roleName = user.UserRoles
                        .Select(x => x.Role.RoleName)
                        .FirstOrDefault() ?? "User";
                }

                var token = _jwtService.GenerateToken(user, roleName);

                return new AuthResponseDto
                {
                    Success = true,
                    Message = "Login successful.",
                    Token = token,
                    UserId = user.UserId,
                    FullName = user.FullName,
                    Username = user.Username,
                    Email = user.Email,
                    Role = roleName
                };
            }
            catch (InvalidJwtException)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Invalid Google ID token signature."
                };
            }
            catch (Exception ex)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = $"Google authentication failed: {ex.Message}"
                };
            }
        }
    }
}