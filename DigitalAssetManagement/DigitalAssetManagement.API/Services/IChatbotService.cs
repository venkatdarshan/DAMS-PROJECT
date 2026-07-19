using System.Threading.Tasks;
using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IChatbotService
    {
        Task<ChatResponseDto> ProcessMessageAsync(int userId, string message);
    }
}
