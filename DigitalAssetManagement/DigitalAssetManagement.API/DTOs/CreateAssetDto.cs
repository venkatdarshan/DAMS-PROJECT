using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class CreateAssetDto
    {
        [Required]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public int? CategoryId { get; set; }

        public int? FolderId { get; set; }

        public string Visibility { get; set; } = "Public";

        public string? RestrictedUserIds { get; set; }

        public string? Tags { get; set; }
    }
}