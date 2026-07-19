namespace DigitalAssetManagement.API.DTOs
{
    public class AssetVersionDto
    {
        public int VersionId { get; set; }

        public int AssetId { get; set; }

        public int VersionNumber { get; set; }

        public string FileName { get; set; } = string.Empty;

        public string FilePath { get; set; } = string.Empty;

        public long FileSize { get; set; }

        public string UploadedBy { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
    }
}