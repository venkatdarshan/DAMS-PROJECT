namespace DigitalAssetManagement.API.DTOs
{
    public class FolderDto
    {
        public int FolderId { get; set; }

        public string FolderName { get; set; } = string.Empty;

        public string? Description { get; set; }

        public int? ParentFolderId { get; set; }

        public int UserId { get; set; }

        public DateTime CreatedAt { get; set; }

        public List<FolderBreadcrumbDto> Breadcrumbs { get; set; } = new List<FolderBreadcrumbDto>();
    }

    public class FolderBreadcrumbDto
    {
        public int FolderId { get; set; }
        public string FolderName { get; set; } = string.Empty;
    }
}