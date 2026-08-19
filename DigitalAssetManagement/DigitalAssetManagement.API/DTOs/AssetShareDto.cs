using System;

namespace DigitalAssetManagement.API.DTOs
{
    public class AssetShareDto
    {
        public int ShareId { get; set; }

        public int AssetId { get; set; }

        public string AssetTitle { get; set; } = string.Empty;

        public string FileName { get; set; } = string.Empty;

        public string FileType { get; set; } = string.Empty;

        public string FilePath { get; set; } = string.Empty;

        public long FileSize { get; set; }

        public int SharedByUserId { get; set; }

        public string SharedBy { get; set; } = string.Empty;

        public int SharedWithUserId { get; set; }

        public string SharedWith { get; set; } = string.Empty;

        public DateTime SharedAt { get; set; }

        public string Permission { get; set; } = "View";

        public DateTime? ExpiresAt { get; set; }

        public string? Message { get; set; }

        public string Status { get; set; } = "Active";

        public DateTime? UpdatedAt { get; set; }

        public DateTime? RevokedAt { get; set; }
    }
}