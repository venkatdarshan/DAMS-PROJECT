using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class UpdateFolderDto
    {
        [Required]
        [StringLength(100)]
        public string FolderName { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        // Optional parent folder for moving the folder
        public int? ParentFolderId { get; set; }
    }
}