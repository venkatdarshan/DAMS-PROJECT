using System;

namespace DigitalAssetManagement.API.DTOs
{
    public class AssetShareDto
    {
        public int ShareId { get; set; }

        public int AssetId { get; set; }

        public string AssetTitle { get; set; } = string.Empty;

        public int SharedByUserId { get; set; }

        public string SharedBy { get; set; } = string.Empty;

        public int SharedWithUserId { get; set; }

        public string SharedWith { get; set; } = string.Empty;

        public DateTime SharedAt { get; set; }
    }
}