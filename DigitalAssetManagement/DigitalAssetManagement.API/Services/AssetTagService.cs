using Microsoft.EntityFrameworkCore;
using DigitalAssetManagement.API.Data;
using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Models;

namespace DigitalAssetManagement.API.Services
{
    public class AssetTagService : IAssetTagService
    {
        private readonly ApplicationDbContext _context;

        public AssetTagService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task AssignTagAsync(AssignTagDto dto)
        {
            // Check Asset
            var assetExists = await _context.Assets
                .AnyAsync(a => a.AssetId == dto.AssetId);

            if (!assetExists)
                throw new Exception("Asset not found.");

            // Check Tag
            var tagExists = await _context.Tags
                .AnyAsync(t => t.TagId == dto.TagId);

            if (!tagExists)
                throw new Exception("Tag not found.");

            // Check Duplicate
            var alreadyAssigned = await _context.AssetTags
                .AnyAsync(at =>
                    at.AssetId == dto.AssetId &&
                    at.TagId == dto.TagId);

            if (alreadyAssigned)
                throw new Exception("Tag already assigned to this asset.");

            var assetTag = new AssetTag
            {
                AssetId = dto.AssetId,
                TagId = dto.TagId
            };

            _context.AssetTags.Add(assetTag);

            await _context.SaveChangesAsync();
        }

        public async Task RemoveTagAsync(int assetId, int tagId)
        {
            var assetTag = await _context.AssetTags
                .FirstOrDefaultAsync(at =>
                    at.AssetId == assetId &&
                    at.TagId == tagId);

            if (assetTag == null)
                throw new Exception("Tag mapping not found.");

            _context.AssetTags.Remove(assetTag);

            await _context.SaveChangesAsync();
        }

        public async Task<List<string>> GetTagsByAssetAsync(int assetId)
        {
            return await _context.AssetTags
                .Where(at => at.AssetId == assetId)
                .Include(at => at.Tag)
                .Select(at => at.Tag.TagName)
                .ToListAsync();
        }
    }
}