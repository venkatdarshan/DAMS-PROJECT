using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class CreateAuditLogDto
    {
        [Required]
        public int UserId { get; set; }

        [Required]
        public string Operation { get; set; } = string.Empty;

        [Required]
        public string TableName { get; set; } = string.Empty;

        [Required]
        public int RecordId { get; set; }

        public string? OldValues { get; set; }

        public string? NewValues { get; set; }
    }
}