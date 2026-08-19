using System;

namespace DigitalAssetManagement.API.DTOs
{
    public class UpdateAssetShareDto
    {
        public string Permission { get; set; } = "View";

        public DateTime? ExpiresAt { get; set; }

        public string? Status { get; set; }
    }
}
