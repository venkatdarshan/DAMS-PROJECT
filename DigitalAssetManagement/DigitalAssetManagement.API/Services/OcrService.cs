using System.Threading.Tasks;

namespace DigitalAssetManagement.API.Services
{
    public class OcrService : IOcrService
    {
        public Task<string?> ExtractTextAsync(byte[] fileBytes, string fileName, string mimeType)
        {
            // Stub implementation: currently returns null until Tesseract/OCR is integrated
            return Task.FromResult<string?>(null);
        }
    }
}
