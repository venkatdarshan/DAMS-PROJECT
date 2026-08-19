using System;

namespace DigitalAssetManagement.API.DTOs
{
    public class CreateAssetShareDto
    {
        public int AssetId { get; set; }

        public int SharedWithUserId { get; set; }

        public string Permission { get; set; } = "View";

        public DateTime? ExpiresAt { get; set; }

        public string? Message { get; set; }
    }
}