using System.Threading.Tasks;

namespace DigitalAssetManagement.API.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body);
    }
}
