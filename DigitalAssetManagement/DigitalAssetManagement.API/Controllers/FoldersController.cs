using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class FoldersController : ControllerBase
    {
        private readonly IFolderService _folderService;

        public FoldersController(IFolderService folderService)
        {
            _folderService = folderService;
        }

        // POST: api/Folders
        [HttpPost]
        public async Task<IActionResult> CreateFolder(CreateFolderDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized(new
                {
                    success = false,
                    message = "Invalid token."
                });
            }

            var userId = int.Parse(userIdClaim);

            var folder = await _folderService.CreateFolderAsync(dto, userId);

            return Ok(new
            {
                success = true,
                message = "Folder created successfully.",
                data = folder
            });
        }

        // GET: api/Folders
        [HttpGet]
        public async Task<IActionResult> GetAllFolders()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
            int userId = int.Parse(userIdClaim);
            var roleClaim = User.FindFirstValue(ClaimTypes.Role) ?? "User";

            var folders = await _folderService.GetAllFoldersAsync(userId, roleClaim);

            return Ok(new
            {
                success = true,
                message = "Folders retrieved successfully.",
                data = folders
            });
        }

        // GET: api/Folders/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetFolderById(int id)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
            int userId = int.Parse(userIdClaim);
            var roleClaim = User.FindFirstValue(ClaimTypes.Role) ?? "User";

            try
            {
                var folder = await _folderService.GetFolderByIdAsync(id, userId, roleClaim);

                if (folder == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Folder not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Folder retrieved successfully.",
                    data = folder
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // PUT: api/Folders/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateFolder(int id, UpdateFolderDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
            int userId = int.Parse(userIdClaim);
            var roleClaim = User.FindFirstValue(ClaimTypes.Role) ?? "User";

            try
            {
                var folder = await _folderService.UpdateFolderAsync(id, dto, userId, roleClaim);

                if (folder == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Folder not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Folder updated successfully.",
                    data = folder
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // DELETE: api/Folders/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFolder(int id)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
            int userId = int.Parse(userIdClaim);
            var roleClaim = User.FindFirstValue(ClaimTypes.Role) ?? "User";

            try
            {
                var deleted = await _folderService.DeleteFolderAsync(id, userId, roleClaim);

                if (!deleted)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Folder not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Folder deleted successfully."
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // POST: api/Folders/{id}/empty
        [HttpPost("{id}/empty")]
        public async Task<IActionResult> EmptyFolder(int id)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
            int userId = int.Parse(userIdClaim);
            var roleClaim = User.FindFirstValue(ClaimTypes.Role) ?? "User";

            try
            {
                var success = await _folderService.EmptyFolderAsync(id, userId, roleClaim);
                if (!success) return NotFound(new { success = false, message = "Folder not found." });

                return Ok(new
                {
                    success = true,
                    message = "Folder emptied successfully."
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // POST: api/Folders/{id}/move
        [HttpPost("{id}/move")]
        public async Task<IActionResult> MoveFolder(int id, [FromQuery] int? parentFolderId)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
            int userId = int.Parse(userIdClaim);
            var roleClaim = User.FindFirstValue(ClaimTypes.Role) ?? "User";

            try
            {
                var success = await _folderService.MoveFolderAsync(id, parentFolderId, userId, roleClaim);
                if (!success) return NotFound(new { success = false, message = "Folder not found." });

                return Ok(new
                {
                    success = true,
                    message = "Folder moved successfully."
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        // POST: api/Folders/move-assets
        [HttpPost("move-assets")]
        public async Task<IActionResult> MoveAssets(MoveAssetsDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
            int userId = int.Parse(userIdClaim);
            var roleClaim = User.FindFirstValue(ClaimTypes.Role) ?? "User";

            try
            {
                var success = await _folderService.MoveAssetsToFolderAsync(dto.AssetIds, dto.FolderId, userId, roleClaim);
                if (!success) return NotFound(new { success = false, message = "Operation failed." });

                return Ok(new
                {
                    success = true,
                    message = "Assets moved successfully."
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }
    }

    public class MoveAssetsDto
    {
        public List<int> AssetIds { get; set; } = new List<int>();
        public int? FolderId { get; set; }
    }
}