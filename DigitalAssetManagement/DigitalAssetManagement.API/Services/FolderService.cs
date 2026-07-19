using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using System.IO;

namespace DigitalAssetManagement.API.Services
{
    public class FolderService : IFolderService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public FolderService(ApplicationDbContext context, IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        public async Task<FolderDto> CreateFolderAsync(CreateFolderDto dto, int userId)
        {
            var folder = new Folder
            {
                FolderName = dto.FolderName,
                Description = dto.Description,
                ParentFolderId = dto.ParentFolderId,
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Folders.Add(folder);
            await _context.SaveChangesAsync();

            return new FolderDto
            {
                FolderId = folder.FolderId,
                FolderName = folder.FolderName,
                Description = folder.Description,
                ParentFolderId = folder.ParentFolderId,
                UserId = folder.UserId,
                CreatedAt = folder.CreatedAt
            };
        }

        public async Task<IEnumerable<FolderDto>> GetAllFoldersAsync(int userId, string roleName)
        {
            var query = _context.Folders.AsQueryable();

            if (roleName != "Admin")
            {
                query = query.Where(f => f.UserId == userId);
            }

            return await query
                .Select(folder => new FolderDto
                {
                    FolderId = folder.FolderId,
                    FolderName = folder.FolderName,
                    Description = folder.Description,
                    ParentFolderId = folder.ParentFolderId,
                    UserId = folder.UserId,
                    CreatedAt = folder.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<FolderDto?> GetFolderByIdAsync(int folderId, int userId, string roleName)
        {
            var folder = await _context.Folders.FindAsync(folderId);

            if (folder == null)
                return null;

            if (folder.UserId != userId && roleName != "Admin")
            {
                throw new UnauthorizedAccessException("You are not authorized to access this folder.");
            }

            var breadcrumbs = new List<FolderBreadcrumbDto>();
            var current = folder;
            while (current.ParentFolderId.HasValue)
            {
                var parent = await _context.Folders.FindAsync(current.ParentFolderId.Value);
                if (parent == null) break;
                breadcrumbs.Insert(0, new FolderBreadcrumbDto
                {
                    FolderId = parent.FolderId,
                    FolderName = parent.FolderName
                });
                current = parent;
            }

            return new FolderDto
            {
                FolderId = folder.FolderId,
                FolderName = folder.FolderName,
                Description = folder.Description,
                ParentFolderId = folder.ParentFolderId,
                UserId = folder.UserId,
                CreatedAt = folder.CreatedAt,
                Breadcrumbs = breadcrumbs
            };
        }

        public async Task<FolderDto?> UpdateFolderAsync(int folderId, UpdateFolderDto dto, int userId, string roleName)
        {
            var folder = await _context.Folders.FindAsync(folderId);

            if (folder == null)
                return null;

            if (folder.UserId != userId && roleName != "Admin")
            {
                throw new UnauthorizedAccessException("You are not authorized to modify this folder.");
            }

            folder.FolderName = dto.FolderName;
            folder.Description = dto.Description;
            folder.ParentFolderId = dto.ParentFolderId;

            await _context.SaveChangesAsync();

            return new FolderDto
            {
                FolderId = folder.FolderId,
                FolderName = folder.FolderName,
                Description = folder.Description,
                ParentFolderId = folder.ParentFolderId,
                UserId = folder.UserId,
                CreatedAt = folder.CreatedAt
            };
        }

        public async Task<bool> DeleteFolderAsync(int folderId, int userId, string roleName)
        {
            var folder = await _context.Folders.FindAsync(folderId);

            if (folder == null)
                return false;

            if (folder.UserId != userId && roleName != "Admin")
            {
                throw new UnauthorizedAccessException("You are not authorized to delete this folder.");
            }

            // Dissociate children to prevent foreign key constraint violations
            var childFolders = await _context.Folders.Where(f => f.ParentFolderId == folderId).ToListAsync();
            foreach (var cf in childFolders)
            {
                cf.ParentFolderId = null;
            }

            var assets = await _context.Assets.Where(a => a.FolderId == folderId).ToListAsync();
            foreach (var asset in assets)
            {
                asset.FolderId = null;
            }

            _context.Folders.Remove(folder);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> MoveFolderAsync(int folderId, int? parentFolderId, int userId, string roleName)
        {
            var folder = await _context.Folders.FindAsync(folderId);
            if (folder == null) return false;

            if (folder.UserId != userId && roleName != "Admin")
            {
                throw new UnauthorizedAccessException("You are not authorized to move this folder.");
            }

            if (parentFolderId.HasValue && parentFolderId.Value == folderId)
            {
                throw new InvalidOperationException("A folder cannot be its own parent.");
            }

            folder.ParentFolderId = parentFolderId;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> MoveAssetsToFolderAsync(List<int> assetIds, int? folderId, int userId, string roleName)
        {
            if (folderId.HasValue)
            {
                var folder = await _context.Folders.FindAsync(folderId.Value);
                if (folder == null) return false;
                if (folder.UserId != userId && roleName != "Admin")
                {
                    throw new UnauthorizedAccessException("You do not have permission to place assets in this folder.");
                }
            }

            var assets = await _context.Assets
                .Where(a => assetIds.Contains(a.AssetId))
                .ToListAsync();

            foreach (var asset in assets)
            {
                if (asset.UserId != userId && roleName != "Admin")
                {
                    throw new UnauthorizedAccessException($"You do not have permission to move asset '{asset.Title}'.");
                }
                asset.FolderId = folderId;
            }

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> EmptyFolderAsync(int folderId, int userId, string roleName)
        {
            var folder = await _context.Folders.FindAsync(folderId);
            if (folder == null) return false;

            if (folder.UserId != userId && roleName != "Admin")
            {
                throw new UnauthorizedAccessException("You do not have permission to empty this folder.");
            }

            await EmptyFolderInternalAsync(folderId);
            await _context.SaveChangesAsync();
            return true;
        }

        private async Task EmptyFolderInternalAsync(int folderId)
        {
            // 1. Delete all assets in this folder
            var assets = await _context.Assets.Where(a => a.FolderId == folderId).ToListAsync();
            var webRootPath = _environment.WebRootPath;
            if (string.IsNullOrEmpty(webRootPath))
            {
                webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            }

            foreach (var asset in assets)
            {
                var physicalPath = Path.Combine(
                    webRootPath,
                    asset.FilePath.TrimStart('/')
                        .Replace('/', Path.DirectorySeparatorChar)
                );

                if (File.Exists(physicalPath))
                {
                    File.Delete(physicalPath);
                }

                _context.Assets.Remove(asset);
            }

            // 2. Recursively empty and delete subfolders
            var subfolders = await _context.Folders.Where(f => f.ParentFolderId == folderId).ToListAsync();
            foreach (var sub in subfolders)
            {
                await EmptyFolderInternalAsync(sub.FolderId);
                _context.Folders.Remove(sub);
            }
        }
    }
}