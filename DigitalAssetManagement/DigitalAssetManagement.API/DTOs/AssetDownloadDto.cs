namespace DigitalAssetManagement.API.DTOs
{
    public class AssetDownloadDto
    {
        public int DownloadId { get; set; }

        public int AssetId { get; set; }

        public string AssetTitle { get; set; } = string.Empty;

        public int UserId { get; set; }

        public string UserName { get; set; } = string.Empty;

        public DateTime DownloadedAt { get; set; }

        public string? IPAddress { get; set; }
    }
}