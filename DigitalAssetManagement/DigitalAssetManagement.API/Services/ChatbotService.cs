using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Threading.Tasks;
using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.Extensions.Configuration;

namespace DigitalAssetManagement.API.Services
{
    public class ChatbotService : IChatbotService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly HttpClient _httpClient;

        public ChatbotService(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
            _httpClient = new HttpClient();
        }

        public async Task<ChatResponseDto> ProcessMessageAsync(int userId, string message)
        {
            if (string.IsNullOrWhiteSpace(message))
            {
                return new ChatResponseDto
                {
                    Response = "Message cannot be empty.",
                    NavigateUrl = null
                };
            }

            string cleanMessage = message.Trim().ToLower();
            string responseText = "";
            string? navigateUrl = null;

            // 1. Semantic/Navigation commands mapping
            if (cleanMessage.Contains("open dashboard") || cleanMessage.Contains("go to dashboard") || cleanMessage.Contains("navigate to dashboard"))
            {
                responseText = "Navigating you to the Dashboard analytics page.";
                navigateUrl = "/dashboard";
            }
            else if (cleanMessage.Contains("open assets") || cleanMessage.Contains("go to assets") || cleanMessage.Contains("navigate to assets") || cleanMessage.Contains("all assets"))
            {
                responseText = "Redirecting to your Assets gallery.";
                navigateUrl = "/assets";
            }
            else if (cleanMessage.Contains("open categories") || cleanMessage.Contains("go to categories") || cleanMessage.Contains("navigate to categories"))
            {
                responseText = "Routing you to the Category management view.";
                navigateUrl = "/categories";
            }
            else if (cleanMessage.Contains("open tags") || cleanMessage.Contains("go to tags") || cleanMessage.Contains("navigate to tags"))
            {
                responseText = "Opening the Tags library.";
                navigateUrl = "/tags";
            }
            else if (cleanMessage.Contains("open favorites") || cleanMessage.Contains("go to favorites") || cleanMessage.Contains("navigate to favorites"))
            {
                responseText = "Navigating to your Favorites folder.";
                navigateUrl = "/favorites";
            }
            else if (cleanMessage.Contains("open shared") || cleanMessage.Contains("go to shared") || cleanMessage.Contains("navigate to shared"))
            {
                responseText = "Opening shared assets repository.";
                navigateUrl = "/shared";
            }
            else if (cleanMessage.Contains("open activity") || cleanMessage.Contains("go to activity") || cleanMessage.Contains("navigate to activity") || cleanMessage.Contains("activity log"))
            {
                responseText = "Routing you to your Activity Logs.";
                navigateUrl = "/activity";
            }
            else if (cleanMessage.Contains("open reports") || cleanMessage.Contains("go to reports") || cleanMessage.Contains("navigate to reports"))
            {
                responseText = "Opening reports and analytics dashboard.";
                navigateUrl = "/reports";
            }
            else if (cleanMessage.Contains("open storage") || cleanMessage.Contains("go to storage") || cleanMessage.Contains("navigate to storage"))
            {
                responseText = "Directing you to the Storage usage details page.";
                navigateUrl = "/downloads";
            }
            else if (cleanMessage.Contains("open users") || cleanMessage.Contains("go to users") || cleanMessage.Contains("navigate to users"))
            {
                responseText = "Opening the Users control page.";
                navigateUrl = "/users";
            }
            else if (cleanMessage.Contains("open settings") || cleanMessage.Contains("go to settings") || cleanMessage.Contains("navigate to settings"))
            {
                responseText = "Redirecting you to Settings.";
                navigateUrl = "/settings";
            }

            // 2. DAMS FAQs & Guides mapping (if not already handled by navigation)
            if (string.IsNullOrEmpty(responseText))
            {
                if (cleanMessage.Contains("upload") && (cleanMessage.Contains("asset") || cleanMessage.Contains("file") || cleanMessage.Contains("resume")))
                {
                    responseText = "To upload an asset (like your resume): Click **Assets** in the left sidebar, choose **Add Asset** (or go to `/assets/add`), click on the upload zone to choose your file, and click 'Upload Asset' to save it.";
                }
                else if (cleanMessage.Contains("delete") && (cleanMessage.Contains("file") || cleanMessage.Contains("asset")))
                {
                    responseText = "To delete a file: Navigate to `/assets`, open the asset details page and click the **Delete** button at the bottom. Alternatively, you can select items in the All Assets list and use the Batch Delete options.";
                }
                else if (cleanMessage.Contains("share") && (cleanMessage.Contains("asset") || cleanMessage.Contains("file") || cleanMessage.Contains("resume") || cleanMessage.Contains("it")))
                {
                    responseText = "To share an asset: Open the asset details page (by clicking on it in the asset list) and click the **Share** button in the actions grid. Enter the target User ID you'd like to share it with.";
                }
                else if (cleanMessage.Contains("favorites") || cleanMessage.Contains("favorite"))
                {
                    responseText = "Favorites is a quick access folder. You can add assets to favorites by clicking the heart button on the asset card, and review all saved items by clicking **Favorites** in the sidebar.";
                }
                else if (cleanMessage.Contains("categories") || cleanMessage.Contains("category"))
                {
                    responseText = "Categories let you group assets under common themes (e.g., Marketing, Sales). Click **Categories** in the left sidebar to add new categories.";
                }
                else if (cleanMessage.Contains("create tags") || cleanMessage.Contains("add tags") || cleanMessage.Contains("tags"))
                {
                    responseText = "Tags allow custom keywords on files. Go to **Tags** in the left sidebar to define and manage your tags list.";
                }
                else if (cleanMessage.Contains("activity log") || cleanMessage.Contains("audit log") || cleanMessage.Contains("logs"))
                {
                    responseText = "Click **Activity** in the left sidebar to open the Activity Logs view, where you can audit every upload, download, and modification.";
                }
                else if (cleanMessage.Contains("download"))
                {
                    responseText = "To download a file: Open the asset details view and click the **Download** button. This automatically logs a download record and starts the file fetch.";
                }
                else if (cleanMessage.Contains("change my password") || cleanMessage.Contains("change password"))
                {
                    responseText = "To change your password: Navigate to the **Settings** view in the sidebar, or click on the profile dropdown at the top-right and visit your profile page.";
                }
                else if (cleanMessage.Contains("logout") || cleanMessage.Contains("sign out"))
                {
                    responseText = "To logout: Click on your profile avatar in the top-right corner of the navbar, and select **Sign Out** from the dropdown menu.";
                }
            }

            // 3. AI LLM Integration (OpenAI)
            string? apiKey = _configuration["OpenAI:ApiKey"];
            if (string.IsNullOrEmpty(responseText) && !string.IsNullOrEmpty(apiKey))
            {
                try
                {
                    var requestBody = new
                    {
                        model = "gpt-4o-mini",
                        messages = new[]
                        {
                            new { role = "system", content = "You are DAMS AI Chatbot, a helpful assistant integrated into a Digital Asset Management System. Answer questions about file uploads, asset previews, versions, tags, categories, sharing, downloads, and user settings. Keep your response concise." },
                            new { role = "user", content = message }
                        },
                        max_tokens = 150
                    };

                    _httpClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);
                    var response = await _httpClient.PostAsJsonAsync("https://api.openai.com/v1/chat/completions", requestBody);

                    if (response.IsSuccessStatusCode)
                    {
                        var jsonResult = await response.Content.ReadFromJsonAsync<JsonElement>();
                        responseText = jsonResult.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString()?.Trim() ?? "";
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"OpenAI connection error: {ex.Message}");
                }
            }

            // 4. Default Fallback
            if (string.IsNullOrEmpty(responseText))
            {
                responseText = "I'm sorry, I'm having trouble connecting to the AI service right now. To upload files, click 'Add Asset' under Assets. To share files, open their detail page and click 'Share'. How else can I assist you?";
            }

            // 5. Save to database
            try
            {
                var history = new ChatHistory
                {
                    UserId = userId,
                    Message = message,
                    Response = responseText,
                    CreatedAt = DateTime.UtcNow
                };

                _context.ChatHistories.Add(history);
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Failed to write ChatHistory to DB: {ex.Message}");
            }

            return new ChatResponseDto
            {
                Response = responseText,
                NavigateUrl = navigateUrl,
                CreatedAt = DateTime.UtcNow
            };
        }
    }
}
