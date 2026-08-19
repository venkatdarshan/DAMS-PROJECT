using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class CommentService : ICommentService
    {
        private readonly ApplicationDbContext _context;

        public CommentService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<CommentResponseDto> AddCommentAsync(int userId, CreateCommentDto dto)
        {
            var asset = await _context.Assets.FindAsync(dto.AssetId);

            if (asset == null)
                throw new Exception("Asset not found.");

            var comment = new Comment
            {
                AssetId = dto.AssetId,
                UserId = userId,
                Content = dto.Content,
                CreatedAt = DateTime.UtcNow
            };

            _context.Comments.Add(comment);
            await _context.SaveChangesAsync();

            if (asset.UserId != userId)
            {
                var commenter = await _context.Users.FindAsync(userId);
                var notification = new Notification
                {
                    UserId = asset.UserId,
                    Message = $"User '{commenter?.Username ?? "Someone"}' commented on your asset '{asset.Title}': \"{(comment.Content.Length > 60 ? comment.Content.Substring(0, 57) + "..." : comment.Content)}\"",
                    Type = "Comment",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Notifications.Add(notification);
                await _context.SaveChangesAsync();
            }

            var user = await _context.Users.FindAsync(userId);

            return new CommentResponseDto
            {
                CommentId = comment.CommentId,
                AssetId = comment.AssetId,
                UserId = comment.UserId,
                UserName = user?.Username ?? "",
                Content = comment.Content,
                CreatedAt = comment.CreatedAt
            };
        }

        public async Task<IEnumerable<CommentResponseDto>> GetCommentsByAssetAsync(int assetId)
        {
            return await _context.Comments
                .Where(c => c.AssetId == assetId)
                .Include(c => c.User)
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => new CommentResponseDto
                {
                    CommentId = c.CommentId,
                    AssetId = c.AssetId,
                    UserId = c.UserId,
                    UserName = c.User != null ? c.User.Username : "",
                    Content = c.Content,
                    CreatedAt = c.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<bool> DeleteCommentAsync(int commentId, int userId)
        {
            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.CommentId == commentId);

            if (comment == null)
                return false;

            if (comment.UserId != userId)
                return false;

            _context.Comments.Remove(comment);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}