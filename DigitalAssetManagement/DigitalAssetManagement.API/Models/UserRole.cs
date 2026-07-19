using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    [Table("user_roles")]
    public class UserRole
    {
        [Column("user_id")]
        public int UserId { get; set; }

        [Column("role_id")]
        public int RoleId { get; set; }
        public ICollection<Asset> Assets { get; set; } = new List<Asset>();

        // Navigation Properties
        public User User { get; set; } = null!;
        public Role Role { get; set; } = null!;
    }
}