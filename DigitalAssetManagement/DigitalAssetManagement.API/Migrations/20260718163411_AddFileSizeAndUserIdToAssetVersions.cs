using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DigitalAssetManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class AddFileSizeAndUserIdToAssetVersions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                SET @dbname = DATABASE();
                SET @tablename = 'AssetVersions';
                SET @columnname = 'FileSize';
                SET @preparedStatement = (SELECT IF(
                    (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @columnname) > 0,
                    'SELECT 1',
                    'ALTER TABLE `AssetVersions` ADD `FileSize` bigint NOT NULL DEFAULT 0'
                ));
                PREPARE stmt FROM @preparedStatement;
                EXECUTE stmt;
                DEALLOCATE PREPARE stmt;
            ");

            migrationBuilder.Sql(@"
                SET @dbname = DATABASE();
                SET @tablename = 'AssetVersions';
                SET @columnname = 'UserId';
                SET @preparedStatement = (SELECT IF(
                    (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @columnname) > 0,
                    'SELECT 1',
                    'ALTER TABLE `AssetVersions` ADD `UserId` int NULL'
                ));
                PREPARE stmt FROM @preparedStatement;
                EXECUTE stmt;
                DEALLOCATE PREPARE stmt;
            ");

            migrationBuilder.Sql(@"
                SET @dbname = DATABASE();
                SET @tablename = 'AssetVersions';
                SET @indexname = 'IX_AssetVersions_UserId';
                SET @preparedStatement = (SELECT IF(
                    (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND INDEX_NAME = @indexname) > 0,
                    'SELECT 1',
                    'ALTER TABLE `AssetVersions` ADD INDEX `IX_AssetVersions_UserId` (`UserId`)'
                ));
                PREPARE stmt FROM @preparedStatement;
                EXECUTE stmt;
                DEALLOCATE PREPARE stmt;
            ");

            migrationBuilder.Sql(@"
                SET @dbname = DATABASE();
                SET @tablename = 'AssetVersions';
                SET @constraintname = 'FK_AssetVersions_users_UserId';
                SET @preparedStatement = (SELECT IF(
                    (SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND CONSTRAINT_NAME = @constraintname) > 0,
                    'SELECT 1',
                    'ALTER TABLE `AssetVersions` ADD CONSTRAINT `FK_AssetVersions_users_UserId` FOREIGN KEY (`UserId`) REFERENCES `users` (`user_id`) ON DELETE SET NULL'
                ));
                PREPARE stmt FROM @preparedStatement;
                EXECUTE stmt;
                DEALLOCATE PREPARE stmt;
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AssetVersions_users_UserId",
                table: "AssetVersions");

            migrationBuilder.DropIndex(
                name: "IX_AssetVersions_UserId",
                table: "AssetVersions");

            migrationBuilder.DropColumn(
                name: "FileSize",
                table: "AssetVersions");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "AssetVersions");
        }
    }
}
