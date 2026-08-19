using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class AssetShareService : IAssetShareService
    {
        private readonly ApplicationDbContext _context;

        public AssetShareService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AssetShareDto> ShareAssetAsync(
            int sharedByUserId,
            CreateAssetShareDto dto)
        {
            var asset = await _context.Assets
                .FirstOrDefaultAsync(a => a.AssetId == dto.AssetId);

            if (asset == null)
                throw new Exception("Asset not found.");

            if (sharedByUserId == dto.SharedWithUserId)
                throw new InvalidOperationException("You cannot share an asset with yourself.");

            var recipientUser = await _context.Users
                .FirstOrDefaultAsync(u => u.UserId == dto.SharedWithUserId);

            if (recipientUser == null)
                throw new Exception("Recipient user not found.");

            var sharedByUser = await _context.Users.FindAsync(sharedByUserId);

            var permission = string.IsNullOrWhiteSpace(dto.Permission) ? "View" : dto.Permission.Trim();

            // Check if existing share row already exists
            var existingShare = await _context.AssetShares
                .FirstOrDefaultAsync(s => s.AssetId == dto.AssetId && s.SharedByUserId == sharedByUserId && s.SharedWithUserId == dto.SharedWithUserId);

            AssetShare share;
            if (existingShare != null)
            {
                existingShare.Permission = permission;
                existingShare.ExpiresAt = dto.ExpiresAt;
                existingShare.Message = dto.Message;
                existingShare.Status = "Active";
                existingShare.SharedAt = DateTime.UtcNow;
                existingShare.UpdatedAt = DateTime.UtcNow;
                existingShare.RevokedAt = null;
                _context.AssetShares.Update(existingShare);
                share = existingShare;
            }
            else
            {
                share = new AssetShare
                {
                    AssetId = dto.AssetId,
                    SharedByUserId = sharedByUserId,
                    SharedWithUserId = dto.SharedWithUserId,
                    Permission = permission,
                    ExpiresAt = dto.ExpiresAt,
                    Message = dto.Message,
                    Status = "Active",
                    SharedAt = DateTime.UtcNow
                };
                _context.AssetShares.Add(share);
            }

            // Log activity: Shared Asset
            var log = new ActivityLog
            {
                UserId = sharedByUserId,
                Action = "Shared Asset",
                EntityName = "Asset",
                EntityId = dto.AssetId,
                CreatedAt = DateTime.UtcNow
            };
            _context.ActivityLogs.Add(log);

            // Create notification for recipient
            var notification = new Notification
            {
                UserId = dto.SharedWithUserId,
                Message = $"User '{sharedByUser?.FullName ?? sharedByUser?.Username ?? "Someone"}' shared asset '{asset.Title}' with you (Permission: {permission}).",
                Type = "Share",
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };
            _context.Notifications.Add(notification);

            await _context.SaveChangesAsync();

            return new AssetShareDto
            {
                ShareId = share.ShareId,
                AssetId = asset.AssetId,
                AssetTitle = asset.Title,
                FileName = asset.FileName,
                FileType = asset.FileType,
                FilePath = asset.FilePath,
                FileSize = asset.FileSize,
                SharedByUserId = sharedByUserId,
                SharedBy = sharedByUser?.FullName ?? sharedByUser?.Username ?? ("User #" + sharedByUserId),
                SharedWithUserId = recipientUser.UserId,
                SharedWith = recipientUser.FullName ?? recipientUser.Username ?? ("User #" + recipientUser.UserId),
                SharedAt = share.SharedAt,
                Permission = share.Permission,
                ExpiresAt = share.ExpiresAt,
                Message = share.Message,
                Status = share.Status,
                UpdatedAt = share.UpdatedAt,
                RevokedAt = share.RevokedAt
            };
        }

        // Assets shared WITH the user (Received)
        public async Task<IEnumerable<AssetShareDto>> GetSharedAssetsAsync(int userId)
        {
            var now = DateTime.UtcNow;

            return await _context.AssetShares
                .AsNoTracking()
                .Include(s => s.Asset)
                .Include(s => s.SharedByUser)
                .Include(s => s.SharedWithUser)
                .Where(s => s.SharedWithUserId == userId && s.Status == "Active" && (s.ExpiresAt == null || s.ExpiresAt > now))
                .OrderByDescending(s => s.SharedAt)
                .Select(s => new AssetShareDto
                {
                    ShareId = s.ShareId,
                    AssetId = s.AssetId,
                    AssetTitle = s.Asset != null ? s.Asset.Title : "Untitled Asset",
                    FileName = s.Asset != null ? s.Asset.FileName : "",
                    FileType = s.Asset != null ? s.Asset.FileType : "",
                    FilePath = s.Asset != null ? s.Asset.FilePath : "",
                    FileSize = s.Asset != null ? s.Asset.FileSize : 0,
                    SharedByUserId = s.SharedByUserId,
                    SharedBy = s.SharedByUser != null ? (s.SharedByUser.FullName ?? s.SharedByUser.Username) : ("User #" + s.SharedByUserId),
                    SharedWithUserId = s.SharedWithUserId,
                    SharedWith = s.SharedWithUser != null ? (s.SharedWithUser.FullName ?? s.SharedWithUser.Username) : ("User #" + s.SharedWithUserId),
                    SharedAt = s.SharedAt,
                    Permission = string.IsNullOrEmpty(s.Permission) ? "View" : s.Permission,
                    ExpiresAt = s.ExpiresAt,
                    Message = s.Message,
                    Status = s.Status,
                    UpdatedAt = s.UpdatedAt,
                    RevokedAt = s.RevokedAt
                })
                .ToListAsync();
        }

        // Assets shared BY the user (Sent)
        public async Task<IEnumerable<AssetShareDto>> GetSentAssetsAsync(int userId)
        {
            var shares = await _context.AssetShares
                .AsNoTracking()
                .Include(s => s.Asset)
                .Include(s => s.SharedByUser)
                .Include(s => s.SharedWithUser)
                .Where(s => s.SharedByUserId == userId)
                .OrderByDescending(s => s.SharedAt)
                .ToListAsync();

            var now = DateTime.UtcNow;
            return shares.Select(s => new AssetShareDto
            {
                ShareId = s.ShareId,
                AssetId = s.AssetId,
                AssetTitle = s.Asset != null ? s.Asset.Title : "Untitled Asset",
                FileName = s.Asset != null ? s.Asset.FileName : "",
                FileType = s.Asset != null ? s.Asset.FileType : "",
                FilePath = s.Asset != null ? s.Asset.FilePath : "",
                FileSize = s.Asset != null ? s.Asset.FileSize : 0,
                SharedByUserId = s.SharedByUserId,
                SharedBy = s.SharedByUser != null ? (s.SharedByUser.FullName ?? s.SharedByUser.Username) : ("User #" + s.SharedByUserId),
                SharedWithUserId = s.SharedWithUserId,
                SharedWith = s.SharedWithUser != null ? (s.SharedWithUser.FullName ?? s.SharedWithUser.Username) : ("User #" + s.SharedWithUserId),
                SharedAt = s.SharedAt,
                Permission = string.IsNullOrEmpty(s.Permission) ? "View" : s.Permission,
                ExpiresAt = s.ExpiresAt,
                Message = s.Message,
                Status = (s.Status == "Active" && s.ExpiresAt.HasValue && s.ExpiresAt.Value <= now) ? "Expired" : (string.IsNullOrEmpty(s.Status) ? "Active" : s.Status),
                UpdatedAt = s.UpdatedAt,
                RevokedAt = s.RevokedAt
            }).ToList();
        }

        // Update share permission or expiry
        public async Task<AssetShareDto?> UpdateShareAsync(int shareId, int currentUserId, UpdateAssetShareDto dto)
        {
            var share = await _context.AssetShares
                .Include(s => s.Asset)
                .Include(s => s.SharedByUser)
                .Include(s => s.SharedWithUser)
                .FirstOrDefaultAsync(s => s.ShareId == shareId);

            if (share == null) return null;

            if (share.SharedByUserId != currentUserId)
            {
                throw new UnauthorizedAccessException("You are not authorized to update this share record.");
            }

            if (!string.IsNullOrWhiteSpace(dto.Permission))
            {
                share.Permission = dto.Permission.Trim();
            }

            share.ExpiresAt = dto.ExpiresAt;

            if (!string.IsNullOrWhiteSpace(dto.Status))
            {
                share.Status = dto.Status.Trim();
            }

            share.UpdatedAt = DateTime.UtcNow;

            _context.ActivityLogs.Add(new ActivityLog
            {
                UserId = currentUserId,
                Action = "Updated Share Permission",
                EntityName = "Asset",
                EntityId = share.AssetId,
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();

            return new AssetShareDto
            {
                ShareId = share.ShareId,
                AssetId = share.AssetId,
                AssetTitle = share.Asset?.Title ?? "Untitled Asset",
                FileName = share.Asset?.FileName ?? "",
                FileType = share.Asset?.FileType ?? "",
                FilePath = share.Asset?.FilePath ?? "",
                FileSize = share.Asset?.FileSize ?? 0,
                SharedByUserId = share.SharedByUserId,
                SharedBy = share.SharedByUser?.FullName ?? share.SharedByUser?.Username ?? ("User #" + share.SharedByUserId),
                SharedWithUserId = share.SharedWithUserId,
                SharedWith = share.SharedWithUser?.FullName ?? share.SharedWithUser?.Username ?? ("User #" + share.SharedWithUserId),
                SharedAt = share.SharedAt,
                Permission = share.Permission,
                ExpiresAt = share.ExpiresAt,
                Message = share.Message,
                Status = share.Status,
                UpdatedAt = share.UpdatedAt,
                RevokedAt = share.RevokedAt
            };
        }

        // Revoke share record
        public async Task<bool> RevokeShareAsync(int shareId, int currentUserId)
        {
            var share = await _context.AssetShares.FindAsync(shareId);
            if (share == null) return false;

            if (share.SharedByUserId != currentUserId)
            {
                throw new UnauthorizedAccessException("You are not authorized to revoke this share record.");
            }

            share.Status = "Revoked";
            share.RevokedAt = DateTime.UtcNow;
            share.UpdatedAt = DateTime.UtcNow;

            _context.ActivityLogs.Add(new ActivityLog
            {
                UserId = currentUserId,
                Action = "Revoked Share",
                EntityName = "Asset",
                EntityId = share.AssetId,
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();
            return true;
        }

        // Delete share record physically
        public async Task<bool> DeleteShareAsync(int shareId, int currentUserId)
        {
            var share = await _context.AssetShares.FindAsync(shareId);
            if (share == null) return false;

            if (share.SharedByUserId != currentUserId && share.SharedWithUserId != currentUserId)
            {
                throw new UnauthorizedAccessException("You are not authorized to delete this share record.");
            }

            _context.AssetShares.Remove(share);

            _context.ActivityLogs.Add(new ActivityLog
            {
                UserId = currentUserId,
                Action = "Deleted Share Record",
                EntityName = "Asset",
                EntityId = share.AssetId,
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();
            return true;
        }
    }
}