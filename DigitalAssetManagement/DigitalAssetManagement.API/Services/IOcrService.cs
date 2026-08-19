using System.Threading.Tasks;

namespace DigitalAssetManagement.API.Services
{
    public interface IOcrService
    {
        Task<string?> ExtractTextAsync(byte[] fileBytes, string fileName, string mimeType);
    }
}
