using System.Security.Claims;
using DigitalAssetManagement.API.DTOs.Favorites;
using DigitalAssetManagement.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class FavoritesController : ControllerBase
    {
        private readonly IFavoriteService _favoriteService;

        public FavoritesController(IFavoriteService favoriteService)
        {
            _favoriteService = favoriteService;
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userIdClaim))
                throw new UnauthorizedAccessException("Invalid token.");

            return int.Parse(userIdClaim);
        }

        // Add Favorite
        [HttpPost]
        public async Task<IActionResult> AddFavorite(CreateFavoriteDto dto)
        {
            try
            {
                var result = await _favoriteService.AddFavoriteAsync(GetUserId(), dto);

                return Ok(new
                {
                    success = true,
                    message = "Asset added to favorites successfully.",
                    data = result
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // Get Favorites
        [HttpGet]
        public async Task<IActionResult> GetFavorites()
        {
            var result = await _favoriteService.GetFavoritesAsync(GetUserId());

            return Ok(new
            {
                success = true,
                message = "Favorites retrieved successfully.",
                data = result
            });
        }

        // Remove Favorite
        [HttpDelete("{assetId}")]
        public async Task<IActionResult> RemoveFavorite(int assetId)
        {
            var removed = await _favoriteService.RemoveFavoriteAsync(GetUserId(), assetId);

            if (!removed)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Favorite not found."
                });
            }

            return Ok(new
            {
                success = true,
                message = "Asset removed from favorites successfully."
            });
        }
    }
}