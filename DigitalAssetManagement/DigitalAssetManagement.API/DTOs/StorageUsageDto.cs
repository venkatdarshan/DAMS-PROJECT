namespace DigitalAssetManagement.API.DTOs.Dashboard
{
    public class StorageUsageDto
    {
        public long UsedStorage { get; set; }

        public long TotalStorage { get; set; }

        public double UsagePercentage { get; set; }
    }
}