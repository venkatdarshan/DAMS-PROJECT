using System.Security.Claims;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly INotificationService _notificationService;

        public NotificationsController(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        private int? GetUserId()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userIdClaim))
                return null;

            return int.Parse(userIdClaim);
        }

        [HttpGet]
        public async Task<IActionResult> GetMyNotifications()
        {
            var userId = GetUserId();

            if (userId == null)
                return Unauthorized(new
                {
                    success = false,
                    message = "Invalid token."
                });

            var notifications = await _notificationService.GetUserNotificationsAsync(userId.Value);

            return Ok(notifications);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetNotification(int id)
        {
            var userId = GetUserId();

            if (userId == null)
                return Unauthorized(new
                {
                    success = false,
                    message = "Invalid token."
                });

            var notification = await _notificationService.GetNotificationByIdAsync(id, userId.Value);

            if (notification == null)
                return NotFound(new
                {
                    success = false,
                    message = "Notification not found."
                });

            return Ok(notification);
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateNotificationDto dto)
        {
            var notification = await _notificationService.CreateNotificationAsync(dto);

            return CreatedAtAction(nameof(GetNotification),
                new { id = notification.NotificationId },
                notification);
        }

        [HttpPut("{id}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var userId = GetUserId();

            if (userId == null)
                return Unauthorized(new
                {
                    success = false,
                    message = "Invalid token."
                });

            var success = await _notificationService.MarkAsReadAsync(id, userId.Value);

            if (!success)
                return NotFound(new
                {
                    success = false,
                    message = "Notification not found."
                });

            return Ok(new
            {
                success = true,
                message = "Notification marked as read."
            });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();

            if (userId == null)
                return Unauthorized(new
                {
                    success = false,
                    message = "Invalid token."
                });

            var success = await _notificationService.DeleteNotificationAsync(id, userId.Value);

            if (!success)
                return NotFound(new
                {
                    success = false,
                    message = "Notification not found."
                });

            return Ok(new
            {
                success = true,
                message = "Notification deleted successfully."
            });
        }
    }
}