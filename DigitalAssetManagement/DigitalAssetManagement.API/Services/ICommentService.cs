using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface ICommentService
    {
        Task<CommentResponseDto> AddCommentAsync(int userId, CreateCommentDto dto);

        Task<IEnumerable<CommentResponseDto>> GetCommentsByAssetAsync(int assetId);

        Task<bool> DeleteCommentAsync(int commentId, int userId);
    }
}