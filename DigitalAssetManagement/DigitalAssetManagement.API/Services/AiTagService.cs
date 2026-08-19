using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.Helpers;
using DigitalAssetManagement.API.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using UglyToad.PdfPig;

namespace DigitalAssetManagement.API.Services
{
    public class AiTagService : IAiTagService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly HttpClient _httpClient;

        // Common English stop words
        private static readonly HashSet<string> StopWords = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "the", "and", "a", "an", "of", "to", "for", "in", "is", "on", "at", "by",
            "this", "that", "it", "with", "from", "as", "are", "be", "or", "but", "not",
            "your", "our", "their", "we", "you", "they", "i", "he", "she", "was", "were",
            "have", "has", "had", "do", "does", "did", "but", "if", "then", "else", "than",
            "about", "into", "through", "during", "before", "after", "above", "below",
            "up", "down", "out", "over", "under", "again", "further", "then", "once"
        };

        public AiTagService(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
            _httpClient = new HttpClient();
        }

        public async Task<IEnumerable<string>> GenerateTagsAsync(int assetId, byte[] fileBytes, string fileName, string fileType)
        {
            string extension = Path.GetExtension(fileName).ToLower().TrimStart('.');
            string extractedText = string.Empty;

            // 1. Extract text based on file format
            try
            {
                if (extension == "txt")
                {
                    extractedText = Encoding.UTF8.GetString(fileBytes);
                }
                else if (extension == "pdf")
                {
                    extractedText = ExtractPdfText(fileBytes);
                }
                else if (new[] { "docx", "xlsx", "pptx" }.Contains(extension))
                {
                    extractedText = OpenXmlTextExtractor.ExtractText(fileBytes, extension);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error extracting text for AI tags: {ex.Message}");
            }

            // 2. Try OpenAI API if Key is present
            string? apiKey = _configuration["OpenAI:ApiKey"];
            if (!string.IsNullOrEmpty(apiKey))
            {
                try
                {
                    bool isImage = fileType.StartsWith("image/", StringComparison.OrdinalIgnoreCase) ||
                                  new[] { "jpg", "jpeg", "png", "gif", "webp" }.Contains(extension);

                    if (isImage)
                    {
                        var tags = await GenerateImageTagsFromOpenAiAsync(fileBytes, fileType, apiKey);
                        if (tags != null && tags.Any()) return tags;
                    }
                    else
                    {
                        var tags = await GenerateDocumentTagsFromOpenAiAsync(fileName, extractedText, apiKey);
                        if (tags != null && tags.Any()) return tags;
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"OpenAI tag generation failed: {ex.Message}");
                }
            }

            // 3. Fallback to Local Rule-Based Keyword Extractor
            return GenerateFallbackTags(fileName, extractedText, extension);
        }

        private string ExtractPdfText(byte[] fileBytes)
        {
            try
            {
                var sb = new StringBuilder();
                using (var pdf = PdfDocument.Open(fileBytes))
                {
                    foreach (var page in pdf.GetPages())
                    {
                        sb.AppendLine(page.Text);
                    }
                }
                return sb.ToString();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"PdfPig failed: {ex.Message}");
                return string.Empty;
            }
        }

        private async Task<IEnumerable<string>?> GenerateImageTagsFromOpenAiAsync(byte[] fileBytes, string fileType, string apiKey)
        {
            string base64Image = Convert.ToBase64String(fileBytes);
            string dataUri = $"data:{fileType};base64,{base64Image}";

            var requestBody = new
            {
                model = "gpt-4o-mini",
                messages = new object[]
                {
                    new
                    {
                        role = "user",
                        content = new object[]
                        {
                            new { type = "text", text = "Perform OCR on this image and analyze its visual content. Generate 5 to 7 highly relevant keywords/tags for a Digital Asset Management System. Return the suggested tags as a single comma-separated list of lowercase words/phrases. Do not include markdown, numbers, or explanation." },
                            new { type = "image_url", image_url = new { url = dataUri } }
                        }
                    }
                },
                max_tokens = 100
            };

            _httpClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);
            var response = await _httpClient.PostAsJsonAsync("https://api.openai.com/v1/chat/completions", requestBody);

            if (response.IsSuccessStatusCode)
            {
                var jsonResult = await response.Content.ReadFromJsonAsync<JsonElement>();
                string content = jsonResult.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString() ?? "";
                return ParseCsvTags(content);
            }

            return null;
        }

        private async Task<IEnumerable<string>?> GenerateDocumentTagsFromOpenAiAsync(string fileName, string text, string apiKey)
        {
            // Limit text size to avoid token limit errors
            string docContent = string.IsNullOrEmpty(text) ? "[Scanned Document / No Text]" : text.Substring(0, Math.Min(text.Length, 3000));
            
            var requestBody = new
            {
                model = "gpt-4o-mini",
                messages = new[]
                {
                    new { role = "system", content = "You are DAMS AI, a tag generator. Analyze the text content or metadata of the document, perform OCR/keyword analysis, and output 5 to 7 highly relevant tags. Return the suggested tags as a single comma-separated list of keywords. Return ONLY the comma-separated list. No description, no formatting, no markdown." },
                    new { role = "user", content = $"Document Name: {fileName}\nContent Sample:\n{docContent}" }
                },
                max_tokens = 100
            };

            _httpClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);
            var response = await _httpClient.PostAsJsonAsync("https://api.openai.com/v1/chat/completions", requestBody);

            if (response.IsSuccessStatusCode)
            {
                var jsonResult = await response.Content.ReadFromJsonAsync<JsonElement>();
                string content = jsonResult.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString() ?? "";
                return ParseCsvTags(content);
            }

            return null;
        }

        private IEnumerable<string> ParseCsvTags(string responseText)
        {
            if (string.IsNullOrEmpty(responseText)) return Enumerable.Empty<string>();

            return responseText.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries)
                               .Select(t => t.Trim().ToLower())
                               .Where(t => t.Length >= 2 && t.Length <= 50)
                               .Distinct();
        }

        private IEnumerable<string> GenerateFallbackTags(string fileName, string text, string extension)
        {
            var suggestedTags = new List<string>();

            // 1. Analyze Filename
            string cleanFileName = Path.GetFileNameWithoutExtension(fileName);
            var filenameWords = Regex.Split(cleanFileName, @"[^a-zA-Z0-9]")
                                     .Select(w => w.Trim().ToLower())
                                     .Where(w => w.Length >= 3 && !StopWords.Contains(w));
            
            foreach (var word in filenameWords)
            {
                suggestedTags.Add(word);
            }

            // 2. Add extension / general category tags
            suggestedTags.Add(extension.ToLower());
            bool isDoc = new[] { "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt" }.Contains(extension);
            bool isImg = new[] { "png", "jpg", "jpeg", "gif", "webp" }.Contains(extension);
            bool isVid = new[] { "mp4", "mov", "avi", "mkv" }.Contains(extension);
            bool isAud = new[] { "mp3", "wav", "aac" }.Contains(extension);

            if (isDoc) suggestedTags.Add("document");
            if (isImg) suggestedTags.Add("image");
            if (isVid) suggestedTags.Add("video");
            if (isAud) suggestedTags.Add("audio");

            // 3. Analyze Content Text if present
            if (!string.IsNullOrWhiteSpace(text))
            {
                // Tokenize words
                var words = Regex.Matches(text.ToLower(), @"\b[a-z]{3,20}\b")
                                 .Cast<Match>()
                                 .Select(m => m.Value)
                                 .Where(w => !StopWords.Contains(w) && !suggestedTags.Contains(w))
                                 .GroupBy(w => w)
                                 .OrderByDescending(g => g.Count())
                                 .Select(g => g.Key)
                                 .Take(7);

                foreach (var word in words)
                {
                    suggestedTags.Add(word);
                }
            }

            // Apply file-specific tags heuristics for common files
            if (fileName.Contains("invoice", StringComparison.OrdinalIgnoreCase))
            {
                suggestedTags.AddRange(new[] { "finance", "payment", "billing", "accounts" });
            }
            else if (fileName.Contains("resume", StringComparison.OrdinalIgnoreCase) || fileName.Contains("cv", StringComparison.OrdinalIgnoreCase))
            {
                suggestedTags.AddRange(new[] { "resume", "cv", "career", "profile" });
            }
            else if (fileName.Contains("report", StringComparison.OrdinalIgnoreCase) || fileName.Contains("project", StringComparison.OrdinalIgnoreCase))
            {
                suggestedTags.AddRange(new[] { "research", "report", "project", "documentation" });
            }
            else if (isImg)
            {
                suggestedTags.AddRange(new[] { "nature", "landscape", "travel", "outdoor" });
            }

            return suggestedTags.Select(t => t.Trim().ToLower())
                               .Where(t => t.Length >= 2 && t.Length <= 50)
                               .Distinct()
                               .Take(8);
        }
    }
}
