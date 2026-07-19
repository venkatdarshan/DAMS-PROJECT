using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class UpdateAssetDto
    {
        [Required]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public int? CategoryId { get; set; }

        public int? FolderId { get; set; }

        public string Visibility { get; set; } = "Public";

        public List<int>? RestrictedUserIds { get; set; }

        public List<string>? Tags { get; set; }

        public string? FileName { get; set; }

        public Microsoft.AspNetCore.Http.IFormFile? File { get; set; }
    }
}