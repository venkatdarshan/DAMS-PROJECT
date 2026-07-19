using System.Collections.Generic;

namespace DigitalAssetManagement.API.DTOs
{
    public class ReportsDataDto
    {
        public MetricDto TotalAssets { get; set; } = new();
        public MetricDto UploadedAssets { get; set; } = new();
        public MetricDto DownloadedAssets { get; set; } = new();
        public MetricDto SharedAssets { get; set; } = new();
        public MetricDto TotalViews { get; set; } = new();

        public List<TrendPointDto> UploadTrend { get; set; } = new();
        public List<TypeDistributionDto> AssetsByType { get; set; } = new();
        public List<CategorySummaryDto> TopCategories { get; set; } = new();
        public List<RecentActivityDto> RecentActivities { get; set; } = new();
        public StorageReportDto StorageUsage { get; set; } = new();
    }

    public class MetricDto
    {
        public int Value { get; set; }
        public double GrowthPercentage { get; set; }
    }

    public class TrendPointDto
    {
        public string Date { get; set; } = string.Empty;
        public int Count { get; set; }
    }

    public class TypeDistributionDto
    {
        public string Type { get; set; } = string.Empty;
        public int Count { get; set; }
        public double Percentage { get; set; }
    }

    public class CategorySummaryDto
    {
        public string Name { get; set; } = string.Empty;
        public int Count { get; set; }
    }

    public class RecentActivityDto
    {
        public string UserInitials { get; set; } = string.Empty;
        public string UserFullName { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public string AssetName { get; set; } = string.Empty;
        public string FileType { get; set; } = string.Empty;
        public string DateTimeFormatted { get; set; } = string.Empty;
    }

    public class StorageReportDto
    {
        public double UsedStorageGB { get; set; }
        public double TotalStorageGB { get; set; }
        public double UsagePercentage { get; set; }
        public List<StorageTypeSizeDto> StorageByType { get; set; } = new();
    }

    public class StorageTypeSizeDto
    {
        public string Type { get; set; } = string.Empty;
        public double SizeGB { get; set; }
        public double Percentage { get; set; }
    }
}
