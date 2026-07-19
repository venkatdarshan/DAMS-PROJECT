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
    public class CommentsController : ControllerBase
    {
        private readonly ICommentService _commentService;

        public CommentsController(ICommentService commentService)
        {
            _commentService = commentService;
        }

        [HttpPost]
        public async Task<IActionResult> AddComment(CreateCommentDto dto)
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

            var comment = await _commentService.AddCommentAsync(userId, dto);

            return Ok(new
            {
                success = true,
                message = "Comment added successfully.",
                data = comment
            });
        }

        [HttpGet("asset/{assetId}")]
        public async Task<IActionResult> GetComments(int assetId)
        {
            var comments = await _commentService.GetCommentsByAssetAsync(assetId);

            return Ok(new
            {
                success = true,
                data = comments
            });
        }

        [HttpDelete("{commentId}")]
        public async Task<IActionResult> DeleteComment(int commentId)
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

            var deleted = await _commentService.DeleteCommentAsync(commentId, userId);

            if (!deleted)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Comment not found or you are not authorized to delete it."
                });
            }

            return Ok(new
            {
                success = true,
                message = "Comment deleted successfully."
            });
        }
    }
}