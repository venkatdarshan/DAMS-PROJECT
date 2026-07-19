namespace DigitalAssetManagement.API.DTOs.Favorites
{
    public class FavoriteDto
    {
        public int FavoriteId { get; set; }

        public int AssetId { get; set; }

        public string Title { get; set; } = string.Empty;

        public string FileName { get; set; } = string.Empty;

        public string FileType { get; set; } = string.Empty;

        public string? CategoryName { get; set; }

        public string? FolderName { get; set; }

        public DateTime AddedDate { get; set; }
    }
}