using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class UploadAssetDto
    {
        [Required]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public int? CategoryId { get; set; }

        [Required]
        public IFormFile File { get; set; } = null!;
    }
}