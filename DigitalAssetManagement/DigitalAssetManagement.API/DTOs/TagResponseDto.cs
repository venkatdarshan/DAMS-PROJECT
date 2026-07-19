namespace DigitalAssetManagement.API.DTOs
{
    public class TagResponseDto
    {
        public int TagId { get; set; }

        public string TagName { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
        public int AssetCount { get; set; }
    }
}