using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class UpdateCategoryDto
    {
        [Required]
        public string CategoryName { get; set; } = string.Empty;

        public string? Description { get; set; }
    }
}