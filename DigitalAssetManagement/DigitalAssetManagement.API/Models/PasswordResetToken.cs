using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    [Table("password_reset_tokens")]
    public class PasswordResetToken
    {
        [Key]
        [Column("token_id")]
        public int TokenId { get; set; }

        [Required]
        [Column("token")]
        public string Token { get; set; } = string.Empty;

        [Required]
        [Column("user_id")]
        public int UserId { get; set; }

        [Required]
        [Column("expiry_time")]
        public DateTime ExpiryTime { get; set; }

        [Column("is_used")]
        public bool IsUsed { get; set; } = false;

        [ForeignKey(nameof(UserId))]
        public User User { get; set; } = null!;
    }
}