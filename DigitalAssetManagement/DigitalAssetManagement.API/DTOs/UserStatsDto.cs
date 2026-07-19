namespace DigitalAssetManagement.API.DTOs
{
    public class UserStatsDto
    {
        public int TotalUsers { get; set; }
        public int RolesCount { get; set; }
        public int ActiveUsers { get; set; }
        public int InactiveUsers { get; set; }
    }
}
