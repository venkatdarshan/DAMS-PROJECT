using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DigitalAssetManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class AddAssetVersions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_asset_versions_assets_asset_id",
                table: "asset_versions");

            migrationBuilder.DropPrimaryKey(
                name: "PK_asset_versions",
                table: "asset_versions");

            migrationBuilder.RenameTable(
                name: "asset_versions",
                newName: "AssetVersions");

            migrationBuilder.RenameColumn(
                name: "version_number",
                table: "AssetVersions",
                newName: "VersionNumber");

            migrationBuilder.RenameColumn(
                name: "file_path",
                table: "AssetVersions",
                newName: "FilePath");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "AssetVersions",
                newName: "CreatedAt");

            migrationBuilder.RenameColumn(
                name: "asset_id",
                table: "AssetVersions",
                newName: "AssetId");

            migrationBuilder.RenameColumn(
                name: "version_id",
                table: "AssetVersions",
                newName: "VersionId");

            migrationBuilder.RenameIndex(
                name: "IX_asset_versions_asset_id",
                table: "AssetVersions",
                newName: "IX_AssetVersions_AssetId");

            migrationBuilder.AlterColumn<string>(
                name: "FilePath",
                table: "AssetVersions",
                type: "varchar(255)",
                maxLength: 255,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "FileName",
                table: "AssetVersions",
                type: "varchar(255)",
                maxLength: 255,
                nullable: false,
                defaultValue: "")
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddPrimaryKey(
                name: "PK_AssetVersions",
                table: "AssetVersions",
                column: "VersionId");

            migrationBuilder.AddForeignKey(
                name: "FK_AssetVersions_assets_AssetId",
                table: "AssetVersions",
                column: "AssetId",
                principalTable: "assets",
                principalColumn: "asset_id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AssetVersions_assets_AssetId",
                table: "AssetVersions");

            migrationBuilder.DropPrimaryKey(
                name: "PK_AssetVersions",
                table: "AssetVersions");

            migrationBuilder.DropColumn(
                name: "FileName",
                table: "AssetVersions");

            migrationBuilder.RenameTable(
                name: "AssetVersions",
                newName: "asset_versions");

            migrationBuilder.RenameColumn(
                name: "VersionNumber",
                table: "asset_versions",
                newName: "version_number");

            migrationBuilder.RenameColumn(
                name: "FilePath",
                table: "asset_versions",
                newName: "file_path");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "asset_versions",
                newName: "created_at");

            migrationBuilder.RenameColumn(
                name: "AssetId",
                table: "asset_versions",
                newName: "asset_id");

            migrationBuilder.RenameColumn(
                name: "VersionId",
                table: "asset_versions",
                newName: "version_id");

            migrationBuilder.RenameIndex(
                name: "IX_AssetVersions_AssetId",
                table: "asset_versions",
                newName: "IX_asset_versions_asset_id");

            migrationBuilder.AlterColumn<string>(
                name: "file_path",
                table: "asset_versions",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(255)",
                oldMaxLength: 255)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddPrimaryKey(
                name: "PK_asset_versions",
                table: "asset_versions",
                column: "version_id");

            migrationBuilder.AddForeignKey(
                name: "FK_asset_versions_assets_asset_id",
                table: "asset_versions",
                column: "asset_id",
                principalTable: "assets",
                principalColumn: "asset_id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
