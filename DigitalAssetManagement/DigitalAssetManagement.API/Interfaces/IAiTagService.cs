using System.Collections.Generic;
using System.Threading.Tasks;

namespace DigitalAssetManagement.API.Interfaces
{
    public interface IAiTagService
    {
        Task<IEnumerable<string>> GenerateTagsAsync(int assetId, byte[] fileBytes, string fileName, string fileType);
    }
}
