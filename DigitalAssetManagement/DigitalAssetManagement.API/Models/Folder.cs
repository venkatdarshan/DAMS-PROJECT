using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DigitalAssetManagement.API.Models
{
    [Table("folders")]
    public class Folder
    {
        [Key]
        public int FolderId { get; set; }

        [Required]
        [StringLength(100)]
        public string FolderName { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        // Self-referencing parent folder (optional)
        public int? ParentFolderId { get; set; }

        [ForeignKey(nameof(ParentFolderId))]
        public Folder? ParentFolder { get; set; }

        // Folder owner
        [Required]
        public int UserId { get; set; }

        [ForeignKey(nameof(UserId))]
        public User? User { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property for child folders
        public ICollection<Folder> ChildFolders { get; set; } = new List<Folder>();
    }
}