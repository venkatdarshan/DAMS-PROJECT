using System;
using System.Security.Claims;
using System.Threading.Tasks;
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

        // POST: api/AssetShares/share
        [HttpPost("share")]
        public async Task<IActionResult> ShareAsset([FromBody] CreateAssetShareDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized(new { success = false, message = "Invalid token." });
            }

            var userId = int.Parse(userIdClaim);
            try
            {
                var result = await _assetShareService.ShareAssetAsync(userId, dto);
                return Ok(new
                {
                    success = true,
                    message = "Asset shared successfully.",
                    data = result
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        // GET: api/AssetShares/my-shares OR api/AssetShares/received
        [HttpGet("my-shares")]
        [HttpGet("received")]
        public async Task<IActionResult> GetMySharedAssets()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized(new { success = false, message = "Invalid token." });
            }

            var userId = int.Parse(userIdClaim);
            var result = await _assetShareService.GetSharedAssetsAsync(userId);

            return Ok(new
            {
                success = true,
                message = "Shared assets retrieved successfully.",
                data = result,
                items = result
            });
        }

        // GET: api/AssetShares/sent
        [HttpGet("sent")]
        public async Task<IActionResult> GetSentAssets()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized(new { success = false, message = "Invalid token." });
            }

            var userId = int.Parse(userIdClaim);
            var result = await _assetShareService.GetSentAssetsAsync(userId);

            return Ok(new
            {
                success = true,
                message = "Sent shared assets retrieved successfully.",
                data = result,
                items = result
            });
        }

        // PUT: api/AssetShares/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateShare(int id, [FromBody] UpdateAssetShareDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized(new { success = false, message = "Invalid token." });
            }

            var userId = int.Parse(userIdClaim);
            try
            {
                var result = await _assetShareService.UpdateShareAsync(id, userId, dto);
                if (result == null)
                {
                    return NotFound(new { success = false, message = "Share record not found." });
                }
                return Ok(new
                {
                    success = true,
                    message = "Share permission updated successfully.",
                    data = result
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
        }

        // POST: api/AssetShares/{id}/revoke
        [HttpPost("{id}/revoke")]
        public async Task<IActionResult> RevokeShare(int id)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized(new { success = false, message = "Invalid token." });
            }

            var userId = int.Parse(userIdClaim);
            try
            {
                var revoked = await _assetShareService.RevokeShareAsync(id, userId);
                if (!revoked)
                {
                    return NotFound(new { success = false, message = "Share record not found." });
                }
                return Ok(new { success = true, message = "Share access revoked successfully." });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
        }

        // DELETE: api/AssetShares/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteShare(int id)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized(new { success = false, message = "Invalid token." });
            }

            var userId = int.Parse(userIdClaim);
            try
            {
                var deleted = await _assetShareService.DeleteShareAsync(id, userId);
                if (!deleted)
                {
                    return NotFound(new { success = false, message = "Share record not found." });
                }
                return Ok(new { success = true, message = "Share record deleted successfully." });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
        }
    }
}