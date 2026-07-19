using System.Security.Claims;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AssetSharesController : ControllerBase
    {
        private readonly IAssetShareService _assetShareService;

        public AssetSharesController(IAssetShareService assetShareService)
        {
            _assetShareService = assetShareService;
        }

        [HttpPost("share")]
        public async Task<IActionResult> ShareAsset(CreateAssetShareDto dto)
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

            var result = await _assetShareService.ShareAssetAsync(userId, dto);

            return Ok(new
            {
                success = true,
                message = "Asset shared successfully.",
                data = result
            });
        }

        [HttpGet("my-shares")]
        public async Task<IActionResult> GetMySharedAssets()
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

            var result = await _assetShareService.GetSharedAssetsAsync(userId);

            return Ok(new
            {
                success = true,
                message = "Shared assets retrieved successfully.",
                data = result
            });
        }
    }
}