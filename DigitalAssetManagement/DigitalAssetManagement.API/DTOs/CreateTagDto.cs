using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class CreateTagDto
    {
        [Required]
        [StringLength(100)]
        public string TagName { get; set; } = string.Empty;
    }
}