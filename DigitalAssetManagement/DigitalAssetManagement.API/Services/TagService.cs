using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DigitalAssetManagement.API.Services
{
    public class TagService : ITagService
    {
        private readonly ApplicationDbContext _context;

        public TagService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<TagResponseDto> CreateTagAsync(CreateTagDto dto)
        {
            var exists = await _context.Tags
                .AnyAsync(t => t.TagName.ToLower() == dto.TagName.Trim().ToLower());

            if (exists)
            {
                throw new InvalidOperationException("A tag with this name already exists.");
            }

            var tag = new Tag
            {
                TagName = dto.TagName.Trim()
            };

            _context.Tags.Add(tag);
            await _context.SaveChangesAsync();

            return new TagResponseDto
            {
                TagId = tag.TagId,
                TagName = tag.TagName,
                CreatedAt = tag.CreatedAt
            };
        }

        public async Task<IEnumerable<TagResponseDto>> GetAllTagsAsync(int userId, string roleName)
        {
            var tags = await _context.Tags
                .Include(t => t.AssetTags)
                    .ThenInclude(at => at.Asset)
                        .ThenInclude(a => a.RestrictedAssetUsers)
                .ToListAsync();

            return tags.Select(tag =>
            {
                var visibleAssets = tag.AssetTags.Select(at => at.Asset).Where(a => a != null).AsQueryable();
                if (roleName != "Admin")
                {
                    visibleAssets = visibleAssets.Where(a =>
                        a.UserId == userId ||
                        a.Visibility == "Public" ||
                        (a.Visibility == "Restricted" && a.RestrictedAssetUsers.Any(rau => rau.UserId == userId))
                    );
                }

                return new TagResponseDto
                {
                    TagId = tag.TagId,
                    TagName = tag.TagName,
                    CreatedAt = tag.CreatedAt,
                    AssetCount = visibleAssets.Count()
                };
            }).ToList();
        }

        public async Task<TagResponseDto?> GetTagByIdAsync(int id)
        {
            var tag = await _context.Tags.FindAsync(id);

            if (tag == null)
                return null;

            return new TagResponseDto
            {
                TagId = tag.TagId,
                TagName = tag.TagName,
                CreatedAt = tag.CreatedAt
            };
        }

        public async Task<TagResponseDto?> UpdateTagAsync(int id, UpdateTagDto dto)
        {
            var tag = await _context.Tags.FindAsync(id);

            if (tag == null)
                return null;

            var exists = await _context.Tags
                .AnyAsync(t => t.TagName.ToLower() == dto.TagName.Trim().ToLower() && t.TagId != id);

            if (exists)
            {
                throw new InvalidOperationException("A tag with this name already exists.");
            }

            tag.TagName = dto.TagName.Trim();

            await _context.SaveChangesAsync();

            return new TagResponseDto
            {
                TagId = tag.TagId,
                TagName = tag.TagName,
                CreatedAt = tag.CreatedAt
            };
        }

        public async Task<bool> DeleteTagAsync(int id)
        {
            var tag = await _context.Tags.FindAsync(id);

            if (tag == null)
                return false;

            _context.Tags.Remove(tag);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}