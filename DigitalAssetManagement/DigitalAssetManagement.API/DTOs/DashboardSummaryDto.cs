namespace DigitalAssetManagement.API.DTOs.Dashboard
{
    public class DashboardSummaryDto
    {
        public int TotalAssets { get; set; }

        public int TotalUsers { get; set; }

        public int TotalCategories { get; set; }

        public int TotalTags { get; set; }

        public int TotalDownloads { get; set; }

        public int TotalShares { get; set; }

        public int TotalFavorites { get; set; }

        public int TotalComments { get; set; }

        public int TotalFolders { get; set; }
    }
}