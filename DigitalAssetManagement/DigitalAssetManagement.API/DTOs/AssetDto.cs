namespace DigitalAssetManagement.API.DTOs
{
    public class AssetDto
    {
        public int AssetId { get; set; }

        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string FileName { get; set; } = string.Empty;

        public string FileType { get; set; } = string.Empty;

        public long FileSize { get; set; }

        public string FilePath { get; set; } = string.Empty;

        public DateTime UploadedAt { get; set; }

        public int UserId { get; set; }

        public int? CategoryId { get; set; }

        public int? FolderId { get; set; }

        public string UploadedBy { get; set; } = string.Empty;

        public string CategoryName { get; set; } = string.Empty;

        public List<string> Tags { get; set; } = new List<string>();

        public string Visibility { get; set; } = "Public";

        public List<int> RestrictedUserIds { get; set; } = new List<int>();
    }
}