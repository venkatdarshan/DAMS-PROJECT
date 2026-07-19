namespace DigitalAssetManagement.API.DTOs
{
    public class CategoryDto
    {
        public int CategoryId { get; set; }

        public string CategoryName { get; set; } = string.Empty;

        public string? Description { get; set; }

        public int AssetCount { get; set; }
    }
}