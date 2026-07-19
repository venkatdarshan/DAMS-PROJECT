namespace DigitalAssetManagement.API.DTOs
{
    public class CommentResponseDto
    {
        public int CommentId { get; set; }

        public int AssetId { get; set; }

        public int UserId { get; set; }

        public string UserName { get; set; } = string.Empty;

        public string Content { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
    }
}