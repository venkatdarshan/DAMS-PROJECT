using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    [Table("assets")]
    public class Asset
    {
        [Key]
        [Column("asset_id")]
        public int AssetId { get; set; }

        [Required]
        [Column("asset_name")]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(1000)]
        [Column("description")]
        public string? Description { get; set; }

        [Required]
        [Column("file_name")]
        public string FileName { get; set; } = string.Empty;

        [Required]
        [Column("file_path")]
        public string FilePath { get; set; } = string.Empty;

        [Required]
        [Column("file_type")]
        public string FileType { get; set; } = string.Empty;

        [Column("file_size")]
        public long FileSize { get; set; }

        [Column("uploaded_at")]
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

        [Column("uploaded_by")]
        public int UserId { get; set; }

        [Column("category_id")]
        public int? CategoryId { get; set; }

        [ForeignKey(nameof(UserId))]
        public User? User { get; set; }

        [ForeignKey(nameof(CategoryId))]
        public Category? Category { get; set; }

        [Column("folder_id")]
        public int? FolderId { get; set; }

        [ForeignKey(nameof(FolderId))]
        public Folder? Folder { get; set; }

        [Column("ocr_text")]
        public string? OcrText { get; set; }

        [Required]
        [Column("visibility")]
        [MaxLength(20)]
        public string Visibility { get; set; } = "Public";

        public ICollection<RestrictedAssetUser> RestrictedAssetUsers { get; set; } = new List<RestrictedAssetUser>();

        public ICollection<AssetTag> AssetTags { get; set; } = new List<AssetTag>();

        public ICollection<AssetDownload> AssetDownloads { get; set; } = new List<AssetDownload>();
    }
}