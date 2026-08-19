using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IAssetService
    {
        // Create Asset
        Task<AssetDto> CreateAssetAsync(
            CreateAssetDto createAssetDto,
            IFormFile file,
            int userId);

        // Get All Assets
        Task<IEnumerable<AssetDto>> GetAllAssetsAsync(int userId, string roleName);

        // Get Asset By Id
        Task<AssetDto?> GetAssetByIdAsync(int id, int userId, string roleName);

        // Update Asset
        Task<bool> UpdateAssetAsync(
            int id,
            UpdateAssetDto updateAssetDto,
            int userId,
            string roleName);

        // Delete Asset
        Task<bool> DeleteAssetAsync(int id, int userId, string roleName);

        // Search & Filter Assets
        Task<AssetSearchResponseDto> SearchAssetsAsync(
            SearchAssetDto dto, int userId, string roleName);

        // Autocomplete suggestions
        Task<IEnumerable<string>> GetAutocompleteSuggestionsAsync(
            string query, int userId, string roleName);

        // Secure Download
        Task<(byte[] FileBytes, string ContentType, string FileName)?> DownloadAssetAsync(
            int id,
            int userId,
            string roleName);

        // Secure Preview
        Task<(byte[] FileBytes, string ContentType)?> PreviewAssetAsync(
            int id,
            int userId,
            string roleName);

        Task<AssetDetailsDto?> GetAssetById(int id, int userId, string roleName);
    }
}