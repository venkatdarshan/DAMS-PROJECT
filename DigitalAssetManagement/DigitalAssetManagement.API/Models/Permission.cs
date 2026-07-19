using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    [Table("permissions")]
    public class Permission
    {
        [Key]
        [Column("permission_id")]
        public int PermissionId { get; set; }

        [Required]
        [Column("permission_name")]
        [MaxLength(100)]
        public string PermissionName { get; set; } = string.Empty;

        [Column("description")]
        public string? Description { get; set; }
    }
}