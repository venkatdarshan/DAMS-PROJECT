using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace DigitalAssetManagement.API.Services
{
    public class SemanticSearchService : ISemanticSearchService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ILogger<SemanticSearchService> _logger;
        private readonly HttpClient _httpClient;

        public SemanticSearchService(
            ApplicationDbContext context,
            IConfiguration configuration,
            ILogger<SemanticSearchService> logger)
        {
            _context = context;
            _configuration = configuration;
            _logger = logger;
            _httpClient = new HttpClient();
        }

        private string GetApiKey()
        {
            return _configuration["SemanticSearch:ApiKey"]
                ?? _configuration["OpenAI:ApiKey"]
                ?? Environment.GetEnvironmentVariable("OPENAI_API_KEY")
                ?? string.Empty;
        }

        private string GetEmbeddingModel()
        {
            return _configuration["SemanticSearch:Model"] ?? "text-embedding-3-small";
        }

        // ==========================================
        // 1. Generate Embedding Vector
        // ==========================================
        public async Task<float[]> GenerateEmbeddingAsync(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return Array.Empty<float>();

            string apiKey = GetApiKey();
            string model = GetEmbeddingModel();

            // 1. Try OpenAI Embedding API if API key is provided
            if (!string.IsNullOrEmpty(apiKey))
            {
                try
                {
                    _httpClient.DefaultRequestHeaders.Authorization =
                        new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);

                    var requestBody = new
                    {
                        model = model,
                        input = text.Length > 8000 ? text.Substring(0, 8000) : text
                    };

                    var response = await _httpClient.PostAsJsonAsync("https://api.openai.com/v1/embeddings", requestBody);
                    if (response.IsSuccessStatusCode)
                    {
                        var jsonResult = await response.Content.ReadFromJsonAsync<JsonElement>();
                        var dataArray = jsonResult.GetProperty("data");
                        if (dataArray.GetArrayLength() > 0)
                        {
                            var embeddingElement = dataArray[0].GetProperty("embedding");
                            var floats = new List<float>();
                            foreach (var item in embeddingElement.EnumerateArray())
                            {
                                floats.Add(item.GetSingle());
                            }
                            return floats.ToArray();
                        }
                    }
                    else
                    {
                        _logger.LogWarning($"OpenAI Embedding API returned non-success code: {response.StatusCode}");
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "OpenAI Embedding API call failed. Falling back to local vectorizer.");
                }
            }

            // 2. Fallback Local Term Vectorizer (Deterministic high-dimensional hashing vector)
            return GenerateLocalTermVector(text);
        }

        // ==========================================
        // 2. Local Fallback Vector Generator
        // ==========================================
        private float[] GenerateLocalTermVector(string text)
        {
            const int vectorDimensions = 256;
            var vector = new float[vectorDimensions];
            var rawTokens = Regex.Matches(text.ToLower(), @"\b[a-z0-9]{2,30}\b")
                                 .Cast<Match>()
                                 .Select(m => m.Value)
                                 .ToList();

            if (!rawTokens.Any()) return vector;

            // Semantic concept expansion dictionary for offline vectorizer
            var expandedTokens = new List<string>(rawTokens);
            foreach (var t in rawTokens)
            {
                if (t.Contains("resume") || t.Contains("cv") || t.Contains("curriculum") || t.Contains("vitae") || t.Contains("career") || t.Contains("job") || t.Contains("hiring"))
                {
                    expandedTokens.AddRange(new[] { "resume", "cv", "career", "job", "document", "applicant" });
                }
                if (t.Contains("finance") || t.Contains("financial") || t.Contains("revenue") || t.Contains("report") || t.Contains("performance") || t.Contains("profit") || t.Contains("earning"))
                {
                    expandedTokens.AddRange(new[] { "finance", "financial", "revenue", "report", "performance", "accounting" });
                }
                if (t.Contains("certificate") || t.Contains("degree") || t.Contains("completion") || t.Contains("achievement") || t.Contains("diploma") || t.Contains("programming"))
                {
                    expandedTokens.AddRange(new[] { "certificate", "degree", "achievement", "education", "qualification" });
                }
                if (t.Contains("beach") || t.Contains("ocean") || t.Contains("sea") || t.Contains("coast") || t.Contains("sunset") || t.Contains("nature"))
                {
                    expandedTokens.AddRange(new[] { "beach", "ocean", "sea", "landscape", "travel", "nature" });
                }
            }

            foreach (var token in expandedTokens)
            {
                using var md5 = MD5.Create();
                var hash = md5.ComputeHash(Encoding.UTF8.GetBytes(token));
                int index = Math.Abs(BitConverter.ToInt32(hash, 0)) % vectorDimensions;
                int weightIndex = Math.Abs(BitConverter.ToInt32(hash, 4)) % vectorDimensions;
                vector[index] += 1.0f;
                vector[weightIndex] += 0.5f;
            }

            // Normalize vector to unit length
            double norm = Math.Sqrt(vector.Sum(v => v * v));
            if (norm > 0)
            {
                for (int i = 0; i < vectorDimensions; i++)
                {
                    vector[i] = (float)(vector[i] / norm);
                }
            }

            return vector;
        }

        // ==========================================
        // 3. Cosine Similarity Calculation
        // ==========================================
        private double CalculateCosineSimilarity(float[] vecA, float[] vecB)
        {
            if (vecA == null || vecB == null || vecA.Length == 0 || vecB.Length == 0)
                return 0.0;

            int len = Math.Min(vecA.Length, vecB.Length);
            double dotProduct = 0.0;
            double normA = 0.0;
            double normB = 0.0;

            for (int i = 0; i < len; i++)
            {
                dotProduct += vecA[i] * vecB[i];
                normA += vecA[i] * vecA[i];
                normB += vecB[i] * vecB[i];
            }

            if (normA == 0.0 || normB == 0.0)
                return 0.0;

            double similarity = dotProduct / (Math.Sqrt(normA) * Math.Sqrt(normB));
            return Math.Max(0.0, Math.Min(1.0, similarity));
        }

        // ==========================================
        // 4. Index Asset Embedding
        // ==========================================
        public async Task IndexAssetAsync(int assetId)
        {
            try
            {
                var asset = await _context.Assets
                    .Include(a => a.Category)
                    .Include(a => a.Folder)
                    .Include(a => a.AssetTags)
                        .ThenInclude(at => at.Tag)
                    .FirstOrDefaultAsync(a => a.AssetId == assetId);

                if (asset == null) return;

                // Build searchable text representation
                var tagsList = asset.AssetTags != null
                    ? string.Join(" ", asset.AssetTags.Select(at => at.Tag?.TagName ?? ""))
                    : "";

                var sb = new StringBuilder();
                sb.AppendLine($"Title: {asset.Title}");
                sb.AppendLine($"File Name: {asset.FileName}");
                if (!string.IsNullOrEmpty(asset.Description))
                    sb.AppendLine($"Description: {asset.Description}");
                if (asset.Category != null)
                    sb.AppendLine($"Category: {asset.Category.CategoryName}");
                if (!string.IsNullOrEmpty(tagsList))
                    sb.AppendLine($"Tags: {tagsList}");
                if (asset.Folder != null)
                    sb.AppendLine($"Folder: {asset.Folder.FolderName}");
                if (!string.IsNullOrEmpty(asset.OcrText))
                    sb.AppendLine($"OCR Content: {asset.OcrText}");

                string searchableText = sb.ToString().Trim();
                string contentHash = ComputeMd5Hash(searchableText);

                var existingEmbedding = await _context.AssetEmbeddings
                    .FirstOrDefaultAsync(e => e.AssetId == assetId);

                if (existingEmbedding != null && existingEmbedding.ContentHash == contentHash)
                {
                    // No content changes; skip regeneration
                    return;
                }

                float[] embeddingVector = await GenerateEmbeddingAsync(searchableText);
                string vectorJson = JsonSerializer.Serialize(embeddingVector);
                string modelName = GetEmbeddingModel();

                if (existingEmbedding != null)
                {
                    existingEmbedding.VectorJson = vectorJson;
                    existingEmbedding.SearchableText = searchableText;
                    existingEmbedding.ContentHash = contentHash;
                    existingEmbedding.ModelName = modelName;
                    existingEmbedding.Status = "Completed";
                    existingEmbedding.UpdatedAt = DateTime.UtcNow;
                    _context.AssetEmbeddings.Update(existingEmbedding);
                }
                else
                {
                    var newEmbedding = new AssetEmbedding
                    {
                        AssetId = assetId,
                        VectorJson = vectorJson,
                        SearchableText = searchableText,
                        ContentHash = contentHash,
                        ModelName = modelName,
                        Status = "Completed",
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    _context.AssetEmbeddings.Add(newEmbedding);
                }

                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Failed to index asset embedding for AssetId={assetId}");
            }
        }

        // ==========================================
        // 5. Reindex All Assets
        // ==========================================
        public async Task ReindexAllAssetsAsync()
        {
            var assetIds = await _context.Assets.Select(a => a.AssetId).ToListAsync();
            foreach (var id in assetIds)
            {
                await IndexAssetAsync(id);
            }
        }

        // ==========================================
        // 6. Search Semantically Across Assets
        // ==========================================
        public async Task<IEnumerable<(int AssetId, double SemanticScore)>> SearchSemanticallyAsync(
            string query,
            IEnumerable<int> allowedAssetIds,
            int limit = 100,
            double threshold = 0.25)
        {
            if (string.IsNullOrWhiteSpace(query))
                return Enumerable.Empty<(int, double)>();

            var allowedSet = new HashSet<int>(allowedAssetIds);
            if (!allowedSet.Any())
                return Enumerable.Empty<(int, double)>();

            float[] queryVector = await GenerateEmbeddingAsync(query);
            if (queryVector == null || queryVector.Length == 0)
                return Enumerable.Empty<(int, double)>();

            var storedEmbeddings = await _context.AssetEmbeddings
                .AsNoTracking()
                .Where(e => allowedSet.Contains(e.AssetId))
                .ToListAsync();

            var scoredList = new List<(int AssetId, double SemanticScore)>();

            foreach (var emb in storedEmbeddings)
            {
                if (string.IsNullOrEmpty(emb.VectorJson)) continue;

                try
                {
                    float[] assetVector = JsonSerializer.Deserialize<float[]>(emb.VectorJson) ?? Array.Empty<float>();
                    double score = CalculateCosineSimilarity(queryVector, assetVector);

                    if (score >= threshold)
                    {
                        scoredList.Add((emb.AssetId, score));
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, $"Failed to deserialize vector for AssetId={emb.AssetId}");
                }
            }

            return scoredList.OrderByDescending(x => x.SemanticScore).Take(limit);
        }

        private string ComputeMd5Hash(string input)
        {
            using var md5 = MD5.Create();
            byte[] inputBytes = Encoding.UTF8.GetBytes(input);
            byte[] hashBytes = md5.ComputeHash(inputBytes);
            return Convert.ToHexString(hashBytes);
        }
    }
}
