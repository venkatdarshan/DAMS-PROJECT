using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    [Table("asset_embeddings")]
    public class AssetEmbedding
    {
        [Key]
        [Column("asset_embedding_id")]
        public int AssetEmbeddingId { get; set; }

        [Required]
        [Column("asset_id")]
        public int AssetId { get; set; }

        [ForeignKey(nameof(AssetId))]
        public Asset? Asset { get; set; }

        [Column("vector_json", TypeName = "TEXT")]
        public string VectorJson { get; set; } = string.Empty;

        [Column("searchable_text", TypeName = "TEXT")]
        public string? SearchableText { get; set; }

        [MaxLength(64)]
        [Column("content_hash")]
        public string? ContentHash { get; set; }

        [MaxLength(100)]
        [Column("model_name")]
        public string ModelName { get; set; } = "text-embedding-3-small";

        [MaxLength(20)]
        [Column("status")]
        public string Status { get; set; } = "Completed";

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
