using System.ComponentModel.DataAnnotations;

namespace DigitalAssetManagement.API.DTOs
{
    public class CreateFolderDto
    {
        [Required]
        [StringLength(100)]
        public string FolderName { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        // Optional parent folder for nested folders
        public int? ParentFolderId { get; set; }
    }
}