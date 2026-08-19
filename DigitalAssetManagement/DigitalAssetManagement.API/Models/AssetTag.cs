using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    [Table("asset_tags")]
    public class AssetTag
    {
        [Column("asset_id")]
        public int AssetId { get; set; }

        [Column("tag_id")]
        public int TagId { get; set; }

        [Column("is_ai_generated")]
        public bool IsAiGenerated { get; set; } = false;

        public Asset Asset { get; set; } = null!;
        public Tag Tag { get; set; } = null!;
    }
}