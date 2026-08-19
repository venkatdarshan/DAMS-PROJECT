using System;

namespace DigitalAssetManagement.API.DTOs
{
    public class SearchAssetDto
    {
        // Backward compatibility
        public string? Title { get; set; }

        // Full smart search query
        public string? Query { get; set; }
        public string? Q { get; set; } // Alternative binding for query

        // Search mode: Keyword, Semantic, Hybrid
        public string? SearchMode { get; set; } = "Hybrid";

        // Filter by category
        public int? CategoryId { get; set; }
        public int? Category { get; set; } // Alternative binding for category

        // Filter by tag
        public int? TagId { get; set; }
        public int? Tag { get; set; } // Alternative binding for tag

        // Filter by file type (e.g., Image, PDF, Video, Document) or extension
        public string? FileType { get; set; }
        public string? Type { get; set; } // Alternative binding for file type

        // Filter by MIME type
        public string? MimeType { get; set; }

        // Filter by uploader/owner user ID
        public int? OwnerId { get; set; }

        // Filter by folder
        public int? FolderId { get; set; }
        public int? Folder { get; set; } // Alternative binding for folder

        // Filter by upload date range
        public DateTime? FromDate { get; set; }

        public DateTime? ToDate { get; set; }

        // Sorting
        public string? SortBy { get; set; } = "relevance";

        public string? SortOrder { get; set; } = "desc";

        // Pagination
        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 20;
    }
}