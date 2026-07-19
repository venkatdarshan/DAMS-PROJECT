using DigitalAssetManagement.API.DTOs.Favorites;

namespace DigitalAssetManagement.API.Interfaces
{
    public interface IFavoriteService
    {
        Task<FavoriteDto> AddFavoriteAsync(int userId, CreateFavoriteDto dto);

        Task<IEnumerable<FavoriteDto>> GetFavoritesAsync(int userId);

        Task<bool> RemoveFavoriteAsync(int userId, int assetId);
    }
}