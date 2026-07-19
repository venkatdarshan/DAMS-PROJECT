using DigitalAssetManagement.API.Models;

namespace DigitalAssetManagement.API.Services
{
    public interface IJwtService
    {
        string GenerateToken(User user, string role);
    }
}