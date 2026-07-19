using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.Models
{
    public class Tag
    {
        [Key]
        public int TagId { get; set; }

        [Required]
        [StringLength(100)]
        public string TagName { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Many-to-Many Relationship
        public ICollection<AssetTag> AssetTags { get; set; } = new List<AssetTag>();
    }
}