using DigitalAssetManagement.API.DTOs;

namespace DigitalAssetManagement.API.Services
{
    public interface INotificationService
    {
        Task<IEnumerable<NotificationDto>> GetUserNotificationsAsync(int userId);

        Task<NotificationDto?> GetNotificationByIdAsync(int notificationId, int userId);

        Task<NotificationDto> CreateNotificationAsync(CreateNotificationDto dto);

        Task<bool> MarkAsReadAsync(int notificationId, int userId);

        Task<bool> DeleteNotificationAsync(int notificationId, int userId);
    }
}