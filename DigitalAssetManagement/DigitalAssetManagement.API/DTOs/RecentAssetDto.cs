namespace DigitalAssetManagement.API.DTOs.Dashboard
{
    public class RecentAssetDto
    {
        public int AssetId { get; set; }

        public string Title { get; set; } = string.Empty;

        public string FileType { get; set; } = string.Empty;

        public DateTime UploadedAt { get; set; }

        public long FileSize { get; set; }

        public string UploadedBy { get; set; } = string.Empty;
    }
}