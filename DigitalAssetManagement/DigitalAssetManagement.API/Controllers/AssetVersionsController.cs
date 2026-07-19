using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AssetVersionsController : ControllerBase
    {
        private readonly IAssetVersionService _assetVersionService;

        public AssetVersionsController(IAssetVersionService assetVersionService)
        {
            _assetVersionService = assetVersionService;
        }

        // POST: api/AssetVersions
        [HttpPost]
        public async Task<IActionResult> CreateVersion(CreateAssetVersionDto dto)
        {
            var version = await _assetVersionService.CreateVersionAsync(dto);

            return Ok(new
            {
                success = true,
                message = "Asset version created successfully.",
                data = version
            });
        }

        // GET: api/AssetVersions/5
        [HttpGet("{assetId}")]
        public async Task<IActionResult> GetVersions(int assetId)
        {
            var versions = await _assetVersionService.GetVersionsByAssetIdAsync(assetId);

            return Ok(new
            {
                success = true,
                message = "Asset versions retrieved successfully.",
                data = versions
            });
        }

        // POST: api/AssetVersions/{versionId}/restore
        [HttpPost("{versionId}/restore")]
        public async Task<IActionResult> RestoreVersion(int versionId)
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);
            var success = await _assetVersionService.RestoreVersionAsync(versionId, userId);

            if (!success)
                return NotFound(new { success = false, message = "Version or asset not found." });

            return Ok(new
            {
                success = true,
                message = "Asset version restored successfully."
            });
        }

        // DELETE: api/AssetVersions/{versionId}
        [HttpDelete("{versionId}")]
        public async Task<IActionResult> DeleteVersion(int versionId)
        {
            var success = await _assetVersionService.DeleteVersionAsync(versionId);

            if (!success)
                return NotFound(new { success = false, message = "Version not found." });

            return Ok(new
            {
                success = true,
                message = "Asset version deleted successfully."
            });
        }
    }
}