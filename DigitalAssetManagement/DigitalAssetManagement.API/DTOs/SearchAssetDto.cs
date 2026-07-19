using System;

namespace DigitalAssetManagement.API.DTOs
{
    public class SearchAssetDto
    {
        // Search by asset title
        public string? Title { get; set; }

        // Filter by category
        public int? CategoryId { get; set; }

        // Filter by tag
        public int? TagId { get; set; }

        // Filter by file type (e.g., jpg, pdf, png)
        public string? FileType { get; set; }

        // Filter by folder
        public int? FolderId { get; set; }

        // Filter by upload date range
        public DateTime? FromDate { get; set; }

        public DateTime? ToDate { get; set; }
    }
}