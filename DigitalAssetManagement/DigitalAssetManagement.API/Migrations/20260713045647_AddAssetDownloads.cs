using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DigitalAssetManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class AddAssetDownloads : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_asset_downloads_assets_asset_id",
                table: "asset_downloads");

            migrationBuilder.DropForeignKey(
                name: "FK_asset_downloads_users_user_id",
                table: "asset_downloads");

            migrationBuilder.DropPrimaryKey(
                name: "PK_asset_downloads",
                table: "asset_downloads");

            migrationBuilder.RenameTable(
                name: "asset_downloads",
                newName: "AssetDownloads");

            migrationBuilder.RenameColumn(
                name: "user_id",
                table: "AssetDownloads",
                newName: "UserId");

            migrationBuilder.RenameColumn(
                name: "downloaded_at",
                table: "AssetDownloads",
                newName: "DownloadedAt");

            migrationBuilder.RenameColumn(
                name: "asset_id",
                table: "AssetDownloads",
                newName: "AssetId");

            migrationBuilder.RenameColumn(
                name: "download_id",
                table: "AssetDownloads",
                newName: "DownloadId");

            migrationBuilder.RenameIndex(
                name: "IX_asset_downloads_user_id",
                table: "AssetDownloads",
                newName: "IX_AssetDownloads_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_asset_downloads_asset_id",
                table: "AssetDownloads",
                newName: "IX_AssetDownloads_AssetId");

            migrationBuilder.AddColumn<string>(
                name: "IPAddress",
                table: "AssetDownloads",
                type: "varchar(50)",
                maxLength: 50,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddPrimaryKey(
                name: "PK_AssetDownloads",
                table: "AssetDownloads",
                column: "DownloadId");

            migrationBuilder.AddForeignKey(
                name: "FK_AssetDownloads_assets_AssetId",
                table: "AssetDownloads",
                column: "AssetId",
                principalTable: "assets",
                principalColumn: "asset_id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_AssetDownloads_users_UserId",
                table: "AssetDownloads",
                column: "UserId",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AssetDownloads_assets_AssetId",
                table: "AssetDownloads");

            migrationBuilder.DropForeignKey(
                name: "FK_AssetDownloads_users_UserId",
                table: "AssetDownloads");

            migrationBuilder.DropPrimaryKey(
                name: "PK_AssetDownloads",
                table: "AssetDownloads");

            migrationBuilder.DropColumn(
                name: "IPAddress",
                table: "AssetDownloads");

            migrationBuilder.RenameTable(
                name: "AssetDownloads",
                newName: "asset_downloads");

            migrationBuilder.RenameColumn(
                name: "UserId",
                table: "asset_downloads",
                newName: "user_id");

            migrationBuilder.RenameColumn(
                name: "DownloadedAt",
                table: "asset_downloads",
                newName: "downloaded_at");

            migrationBuilder.RenameColumn(
                name: "AssetId",
                table: "asset_downloads",
                newName: "asset_id");

            migrationBuilder.RenameColumn(
                name: "DownloadId",
                table: "asset_downloads",
                newName: "download_id");

            migrationBuilder.RenameIndex(
                name: "IX_AssetDownloads_UserId",
                table: "asset_downloads",
                newName: "IX_asset_downloads_user_id");

            migrationBuilder.RenameIndex(
                name: "IX_AssetDownloads_AssetId",
                table: "asset_downloads",
                newName: "IX_asset_downloads_asset_id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_asset_downloads",
                table: "asset_downloads",
                column: "download_id");

            migrationBuilder.AddForeignKey(
                name: "FK_asset_downloads_assets_asset_id",
                table: "asset_downloads",
                column: "asset_id",
                principalTable: "assets",
                principalColumn: "asset_id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_asset_downloads_users_user_id",
                table: "asset_downloads",
                column: "user_id",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
