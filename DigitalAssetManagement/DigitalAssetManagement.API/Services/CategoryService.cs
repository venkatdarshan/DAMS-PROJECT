using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ApplicationDbContext _context;

        public CategoryService(ApplicationDbContext context)
        {
            _context = context;
        }

        // Get All Categories
        public async Task<IEnumerable<CategoryDto>> GetAllCategoriesAsync(int userId, string roleName)
        {
            var categories = await _context.Categories
                .Include(c => c.Assets)
                    .ThenInclude(a => a.RestrictedAssetUsers)
                .ToListAsync();

            return categories.Select(c =>
            {
                var visibleAssets = c.Assets.AsQueryable();
                if (roleName != "Admin")
                {
                    visibleAssets = visibleAssets.Where(a =>
                        a.UserId == userId ||
                        a.Visibility == "Public" ||
                        (a.Visibility == "Restricted" && a.RestrictedAssetUsers.Any(rau => rau.UserId == userId))
                    );
                }

                return new CategoryDto
                {
                    CategoryId = c.CategoryId,
                    CategoryName = c.CategoryName,
                    Description = c.Description,
                    AssetCount = visibleAssets.Count()
                };
            }).ToList();
        }

        // Get Category By Id
        public async Task<CategoryDto?> GetCategoryByIdAsync(int id)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
                return null;

            return new CategoryDto
            {
                CategoryId = category.CategoryId,
                CategoryName = category.CategoryName,
                Description = category.Description
            };
        }

        // Create Category
        public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto dto)
        {
            var exists = await _context.Categories
                .AnyAsync(c => c.CategoryName.ToLower() == dto.CategoryName.Trim().ToLower());

            if (exists)
            {
                throw new InvalidOperationException("A category with this name already exists.");
            }

            var category = new Category
            {
                CategoryName = dto.CategoryName.Trim(),
                Description = dto.Description
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return new CategoryDto
            {
                CategoryId = category.CategoryId,
                CategoryName = category.CategoryName,
                Description = category.Description
            };
        }

        // Update Category
        public async Task<bool> UpdateCategoryAsync(int id, UpdateCategoryDto dto)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
                return false;

            var exists = await _context.Categories
                .AnyAsync(c => c.CategoryName.ToLower() == dto.CategoryName.Trim().ToLower() && c.CategoryId != id);

            if (exists)
            {
                throw new InvalidOperationException("A category with this name already exists.");
            }

            category.CategoryName = dto.CategoryName.Trim();
            category.Description = dto.Description;

            _context.Categories.Update(category);
            await _context.SaveChangesAsync();

            return true;
        }

        // Delete Category
        public async Task<bool> DeleteCategoryAsync(int id)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
                return false;

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}