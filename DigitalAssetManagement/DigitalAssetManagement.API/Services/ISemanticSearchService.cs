using System.Collections.Generic;
using System.Threading.Tasks;

namespace DigitalAssetManagement.API.Services
{
    public interface ISemanticSearchService
    {
        Task<float[]> GenerateEmbeddingAsync(string text);
        Task<IEnumerable<(int AssetId, double SemanticScore)>> SearchSemanticallyAsync(
            string query,
            IEnumerable<int> allowedAssetIds,
            int limit = 100,
            double threshold = 0.25);
        Task IndexAssetAsync(int assetId);
        Task ReindexAllAssetsAsync();
    }
}
