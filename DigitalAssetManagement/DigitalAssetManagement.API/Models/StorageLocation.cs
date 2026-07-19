using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    [Table("storage_locations")]
    public class StorageLocation
    {
        [Key]
        [Column("storage_id")]
        public int StorageId { get; set; }

        [Required]
        [Column("storage_name")]
        [MaxLength(100)]
        public string StorageName { get; set; } = string.Empty;

        [Required]
        [Column("storage_path")]
        public string StoragePath { get; set; } = string.Empty;
    }
}