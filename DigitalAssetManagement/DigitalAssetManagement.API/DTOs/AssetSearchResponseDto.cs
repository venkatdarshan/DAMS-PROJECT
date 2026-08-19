using System.Collections.Generic;

namespace DigitalAssetManagement.API.DTOs
{
    public class AssetSearchResponseDto
    {
        public IEnumerable<AssetSearchResultDto> Items { get; set; } = new List<AssetSearchResultDto>();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages { get; set; }
        public bool HasNextPage { get; set; }
        public bool HasPreviousPage { get; set; }
    }

    public class AssetSearchResultDto : AssetDto
    {
        public double RelevanceScore { get; set; }
        public double SemanticScore { get; set; }
        public string? MatchType { get; set; } = "Keyword";
        public string? HighlightedMatch { get; set; }
        public bool IsFavorite { get; set; }
    }
}
