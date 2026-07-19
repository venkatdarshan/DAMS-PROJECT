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
    public class TagsController : ControllerBase
    {
        private readonly ITagService _tagService;
        private readonly ApplicationDbContext _context;

        public TagsController(ITagService tagService, ApplicationDbContext context)
        {
            _tagService = tagService;
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> CreateTag(CreateTagDto dto)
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
                    .AnyAsync(rp => rp.RoleId == userRole.RoleId && rp.Permission != null && rp.Permission.PermissionName == "Create Tag");

                if (!hasPerm)
                {
                    return Forbid();
                }
            }

            try
            {
                var tag = await _tagService.CreateTagAsync(dto);

                return Ok(new
                {
                    success = true,
                    message = "Tag created successfully.",
                    data = tag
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

        [HttpGet]
        public async Task<IActionResult> GetAllTags()
        {
            var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
            var roleName = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value ?? string.Empty;
            var tags = await _tagService.GetAllTagsAsync(userId, roleName);

            return Ok(new
            {
                success = true,
                message = "Tags retrieved successfully.",
                data = tags
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetTagById(int id)
        {
            var tag = await _tagService.GetTagByIdAsync(id);

            if (tag == null)
                return NotFound(new
                {
                    success = false,
                    message = "Tag not found."
                });

            return Ok(new
            {
                success = true,
                message = "Tag retrieved successfully.",
                data = tag
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateTag(int id, UpdateTagDto dto)
        {
            try
            {
                var tag = await _tagService.UpdateTagAsync(id, dto);

                if (tag == null)
                    return NotFound(new
                    {
                        success = false,
                        message = "Tag not found."
                    });

                return Ok(new
                {
                    success = true,
                    message = "Tag updated successfully.",
                    data = tag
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

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteTag(int id)
        {
            var deleted = await _tagService.DeleteTagAsync(id);

            if (!deleted)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Tag not found."
                });
            }

            return Ok(new
            {
                success = true,
                message = "Tag deleted successfully."
            });
        }
    }
}