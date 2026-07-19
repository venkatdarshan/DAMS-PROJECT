namespace DigitalAssetManagement.API.DTOs
{
    public class ActivityLogDto
    {
        public int ActivityLogId { get; set; }

        public int UserId { get; set; }

        public string Action { get; set; } = string.Empty;

        public string? EntityName { get; set; }

        public int? EntityId { get; set; }

        public DateTime CreatedAt { get; set; }

        public string FullName { get; set; } = string.Empty;
    }
}