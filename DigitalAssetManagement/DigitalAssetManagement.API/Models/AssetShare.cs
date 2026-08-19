using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    public class AssetShare
    {
        [Key]
        public int ShareId { get; set; }

        [Required]
        public int AssetId { get; set; }

        [ForeignKey(nameof(AssetId))]
        public Asset? Asset { get; set; }

        [Required]
        public int SharedByUserId { get; set; }

        [ForeignKey(nameof(SharedByUserId))]
        public User? SharedByUser { get; set; }

        [Required]
        public int SharedWithUserId { get; set; }

        [ForeignKey(nameof(SharedWithUserId))]
        public User? SharedWithUser { get; set; }

        public DateTime SharedAt { get; set; } = DateTime.UtcNow;

        [MaxLength(50)]
        public string Permission { get; set; } = "View";

        public DateTime? ExpiresAt { get; set; }

        [MaxLength(500)]
        public string? Message { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Active";

        public DateTime? UpdatedAt { get; set; }

        public DateTime? RevokedAt { get; set; }
    }
}