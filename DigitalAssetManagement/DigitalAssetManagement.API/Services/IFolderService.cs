using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface IFolderService
    {
        Task<FolderDto> CreateFolderAsync(CreateFolderDto dto, int userId);

        Task<IEnumerable<FolderDto>> GetAllFoldersAsync(int userId, string roleName);

        Task<FolderDto?> GetFolderByIdAsync(int folderId, int userId, string roleName);

        Task<FolderDto?> UpdateFolderAsync(int folderId, UpdateFolderDto dto, int userId, string roleName);

        Task<bool> DeleteFolderAsync(int folderId, int userId, string roleName);

        Task<bool> MoveFolderAsync(int folderId, int? parentFolderId, int userId, string roleName);

        Task<bool> MoveAssetsToFolderAsync(List<int> assetIds, int? folderId, int userId, string roleName);

        Task<bool> EmptyFolderAsync(int folderId, int userId, string roleName);
    }
}