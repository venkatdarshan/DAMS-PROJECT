using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class CreateActivityLogDto
    {
        [Required]
        public int UserId { get; set; }

        [Required]
        public string Action { get; set; } = string.Empty;

        public string? EntityName { get; set; }

        public int? EntityId { get; set; }
    }
}