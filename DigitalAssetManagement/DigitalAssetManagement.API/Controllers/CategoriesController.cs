using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using DigitalAssetManagement.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CategoryController : ControllerBase
    {
        private readonly ICategoryService _categoryService;
        private readonly ApplicationDbContext _context;

        public CategoryController(ICategoryService categoryService, ApplicationDbContext context)
        {
            _categoryService = categoryService;
            _context = context;
        }

        // GET: api/category
        [HttpGet]
        public async Task<IActionResult> GetAllCategories()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            int userId = userIdClaim != null ? int.Parse(userIdClaim.Value) : 0;
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            var categories = await _categoryService.GetAllCategoriesAsync(userId, roleName);

            return Ok(new
            {
                success = true,
                message = "Categories retrieved successfully.",
                data = categories
            });
        }

        // GET: api/category/id
        [HttpGet("{id}")]
        public async Task<IActionResult> GetCategoryById(int id)
        {
            var category = await _categoryService.GetCategoryByIdAsync(id);

            if (category == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Category not found."
                });
            }

            return Ok(new
            {
                success = true,
                message = "Category retrieved successfully.",
                data = category
            });
        }

        // POST: api/category
        [HttpPost]
        public async Task<IActionResult> CreateCategory(CreateCategoryDto dto)
        {
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            string roleName = roleClaim != null ? roleClaim.Value : "User";

            if (roleName != "Admin")
            {
                var emailClaim = User.FindFirst(ClaimTypes.Email);
                var email = emailClaim != null ? emailClaim.Value : "";
                var user = await _context.Users
                    .Include(u => u.UserRoles)
                    .FirstOrDefaultAsync(u => u.Email == email);

                if (user == null) return Forbid();
                var userRole = user.UserRoles.FirstOrDefault();
                if (userRole == null) return Forbid();

                var hasPerm = await _context.RolePermissions
                    .Include(rp => rp.Permission)
                    .AnyAsync(rp => rp.RoleId == userRole.RoleId && rp.Permission != null && rp.Permission.PermissionName == "Create Category");

                if (!hasPerm)
                {
                    return Forbid();
                }
            }

            try
            {
                var category = await _categoryService.CreateCategoryAsync(dto);

                return Ok(new
                {
                    success = true,
                    message = "Category created successfully.",
                    data = category
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // PUT: api/category/5
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCategory(int id, UpdateCategoryDto dto)
        {
            try
            {
                var updated = await _categoryService.UpdateCategoryAsync(id, dto);

                if (!updated)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Category not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Category updated successfully."
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // DELETE: api/category/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var deleted = await _categoryService.DeleteCategoryAsync(id);

            if (!deleted)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Category not found."
                });
            }

            return Ok(new
            {
                success = true,
                message = "Category deleted successfully."
            });
        }
    }
}