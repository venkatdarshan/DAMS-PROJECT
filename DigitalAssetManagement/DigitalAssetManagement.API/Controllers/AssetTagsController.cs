using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AssetTagsController : ControllerBase
    {
        private readonly IAssetTagService _assetTagService;

        public AssetTagsController(IAssetTagService assetTagService)
        {
            _assetTagService = assetTagService;
        }

        // Assign Tag to Asset
        [HttpPost("assign")]
        public async Task<IActionResult> AssignTag(AssignTagDto dto)
        {
            await _assetTagService.AssignTagAsync(dto);

            return Ok(new
            {
                success = true,
                message = "Tag assigned successfully."
            });
        }

        // Remove Tag from Asset
        [HttpDelete("remove/{assetId}/{tagId}")]
        public async Task<IActionResult> RemoveTag(int assetId, int tagId)
        {
            await _assetTagService.RemoveTagAsync(assetId, tagId);

            return Ok(new
            {
                success = true,
                message = "Tag removed successfully."
            });
        }

        // Get Tags of an Asset
        [HttpGet("asset/{assetId}")]
        public async Task<IActionResult> GetTagsByAsset(int assetId)
        {
            var tags = await _assetTagService.GetTagsByAssetAsync(assetId);

            return Ok(new
            {
                success = true,
                data = tags
            });
        }
    }
}