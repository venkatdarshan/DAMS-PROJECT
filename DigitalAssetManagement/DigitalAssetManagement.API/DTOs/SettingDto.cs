using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class SettingDto
    {
        [Required]
        public string SettingKey { get; set; } = string.Empty;

        [Required]
        public string SettingValue { get; set; } = string.Empty;

        public string? Description { get; set; }
    }
}