namespace DigitalAssetManagement.API.DTOs
{
    public class CreateAssetShareDto
    {
        public int AssetId { get; set; }

        public int SharedWithUserId { get; set; }
    }
}