using Microsoft.EntityFrameworkCore;
using DigitalAssetManagement.API.Models;

namespace DigitalAssetManagement.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // Authentication
        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<UserRole> UserRoles { get; set; }

        // Assets
        public DbSet<Asset> Assets { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Tag> Tags { get; set; }
        public DbSet<AssetTag> AssetTags { get; set; }
        public DbSet<Folder> Folders { get; set; }
        public DbSet<RestrictedAssetUser> RestrictedAssetUsers { get; set; }

        // Asset Management
        public DbSet<AssetVersion> AssetVersions { get; set; }
        public DbSet<AssetDownload> AssetDownloads { get; set; }
        public DbSet<AssetShare> AssetShares { get; set; }
        public DbSet<Comment> Comments { get; set; }
        public DbSet<Favorite> Favorites { get; set; }

        // Logs & Notifications
        public DbSet<ActivityLog> ActivityLogs { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<StorageLocation> StorageLocations { get; set; }
        public DbSet<Permission> Permissions { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }
        public DbSet<Setting> Settings { get; set; }

        public DbSet<PasswordResetToken> PasswordResetTokens { get; set; }

        public DbSet<ChatHistory> ChatHistories { get; set; }
        public DbSet<AssetEmbedding> AssetEmbeddings { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Composite Primary Keys
            modelBuilder.Entity<UserRole>()
                .HasKey(ur => new { ur.UserId, ur.RoleId });

            modelBuilder.Entity<AssetTag>()
                .HasKey(at => new { at.AssetId, at.TagId });

            // Relationships

            modelBuilder.Entity<UserRole>()
                .HasOne(ur => ur.User)
                .WithMany(u => u.UserRoles)
                .HasForeignKey(ur => ur.UserId);

            modelBuilder.Entity<UserRole>()
                .HasOne(ur => ur.Role)
                .WithMany(r => r.UserRoles)
                .HasForeignKey(ur => ur.RoleId);

            modelBuilder.Entity<AssetTag>()
                .HasOne(at => at.Asset)
                .WithMany(a => a.AssetTags)
                .HasForeignKey(at => at.AssetId);

            modelBuilder.Entity<AssetTag>()
                .HasOne(at => at.Tag)
                .WithMany(t => t.AssetTags)
                .HasForeignKey(at => at.TagId);

            // Asset -> User
            modelBuilder.Entity<Asset>()
                .HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Asset -> Category
            modelBuilder.Entity<Asset>()
                .HasOne(a => a.Category)
                .WithMany(c => c.Assets)
                .HasForeignKey(a => a.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);
            // Asset -> share
            modelBuilder.Entity<AssetShare>()
                .HasOne(a => a.SharedByUser)
                .WithMany()
                .HasForeignKey(a => a.SharedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<AssetShare>()
                .HasOne(a => a.SharedWithUser)
                .WithMany()
                .HasForeignKey(a => a.SharedWithUserId)
                .OnDelete(DeleteBehavior.Restrict);
            // Favorite -> User
            modelBuilder.Entity<Favorite>()
                .HasOne(f => f.User)
                .WithMany()
                .HasForeignKey(f => f.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Favorite -> Asset
            modelBuilder.Entity<Favorite>()
                .HasOne(f => f.Asset)
                .WithMany()
                .HasForeignKey(f => f.AssetId)
                .OnDelete(DeleteBehavior.Cascade);

            // Notification -> User
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.User)
                .WithMany()
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // RestrictedAssetUser -> Asset
            modelBuilder.Entity<RestrictedAssetUser>()
                .HasOne(rau => rau.Asset)
                .WithMany(a => a.RestrictedAssetUsers)
                .HasForeignKey(rau => rau.AssetId)
                .OnDelete(DeleteBehavior.Cascade);

            // RestrictedAssetUser -> User
            modelBuilder.Entity<RestrictedAssetUser>()
                .HasOne(rau => rau.User)
                .WithMany()
                .HasForeignKey(rau => rau.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}