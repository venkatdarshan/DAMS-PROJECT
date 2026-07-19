using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface ICategoryService
    {
        Task<IEnumerable<CategoryDto>> GetAllCategoriesAsync(int userId, string roleName);

        Task<CategoryDto?> GetCategoryByIdAsync(int id);

        Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto dto);

        Task<bool> UpdateCategoryAsync(int id, UpdateCategoryDto dto);

        Task<bool> DeleteCategoryAsync(int id);
    }
}