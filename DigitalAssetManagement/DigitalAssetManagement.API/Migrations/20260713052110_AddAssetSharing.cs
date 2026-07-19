using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DigitalAssetManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class AddAssetSharing : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_asset_shares_assets_asset_id",
                table: "asset_shares");

            migrationBuilder.DropForeignKey(
                name: "FK_asset_shares_users_SharedByUserUserId",
                table: "asset_shares");

            migrationBuilder.DropForeignKey(
                name: "FK_asset_shares_users_SharedWithUserUserId",
                table: "asset_shares");

            migrationBuilder.DropPrimaryKey(
                name: "PK_asset_shares",
                table: "asset_shares");

            migrationBuilder.DropIndex(
                name: "IX_asset_shares_SharedByUserUserId",
                table: "asset_shares");

            migrationBuilder.DropIndex(
                name: "IX_asset_shares_SharedWithUserUserId",
                table: "asset_shares");

            migrationBuilder.DropColumn(
                name: "SharedByUserUserId",
                table: "asset_shares");

            migrationBuilder.DropColumn(
                name: "SharedWithUserUserId",
                table: "asset_shares");

            migrationBuilder.RenameTable(
                name: "asset_shares",
                newName: "AssetShares");

            migrationBuilder.RenameColumn(
                name: "shared_at",
                table: "AssetShares",
                newName: "SharedAt");

            migrationBuilder.RenameColumn(
                name: "asset_id",
                table: "AssetShares",
                newName: "AssetId");

            migrationBuilder.RenameColumn(
                name: "share_id",
                table: "AssetShares",
                newName: "ShareId");

            migrationBuilder.RenameColumn(
                name: "shared_with",
                table: "AssetShares",
                newName: "SharedWithUserId");

            migrationBuilder.RenameColumn(
                name: "shared_by",
                table: "AssetShares",
                newName: "SharedByUserId");

            migrationBuilder.RenameIndex(
                name: "IX_asset_shares_asset_id",
                table: "AssetShares",
                newName: "IX_AssetShares_AssetId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_AssetShares",
                table: "AssetShares",
                column: "ShareId");

            migrationBuilder.CreateIndex(
                name: "IX_AssetShares_SharedByUserId",
                table: "AssetShares",
                column: "SharedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_AssetShares_SharedWithUserId",
                table: "AssetShares",
                column: "SharedWithUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_AssetShares_assets_AssetId",
                table: "AssetShares",
                column: "AssetId",
                principalTable: "assets",
                principalColumn: "asset_id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_AssetShares_users_SharedByUserId",
                table: "AssetShares",
                column: "SharedByUserId",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_AssetShares_users_SharedWithUserId",
                table: "AssetShares",
                column: "SharedWithUserId",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AssetShares_assets_AssetId",
                table: "AssetShares");

            migrationBuilder.DropForeignKey(
                name: "FK_AssetShares_users_SharedByUserId",
                table: "AssetShares");

            migrationBuilder.DropForeignKey(
                name: "FK_AssetShares_users_SharedWithUserId",
                table: "AssetShares");

            migrationBuilder.DropPrimaryKey(
                name: "PK_AssetShares",
                table: "AssetShares");

            migrationBuilder.DropIndex(
                name: "IX_AssetShares_SharedByUserId",
                table: "AssetShares");

            migrationBuilder.DropIndex(
                name: "IX_AssetShares_SharedWithUserId",
                table: "AssetShares");

            migrationBuilder.RenameTable(
                name: "AssetShares",
                newName: "asset_shares");

            migrationBuilder.RenameColumn(
                name: "SharedAt",
                table: "asset_shares",
                newName: "shared_at");

            migrationBuilder.RenameColumn(
                name: "AssetId",
                table: "asset_shares",
                newName: "asset_id");

            migrationBuilder.RenameColumn(
                name: "ShareId",
                table: "asset_shares",
                newName: "share_id");

            migrationBuilder.RenameColumn(
                name: "SharedWithUserId",
                table: "asset_shares",
                newName: "shared_with");

            migrationBuilder.RenameColumn(
                name: "SharedByUserId",
                table: "asset_shares",
                newName: "shared_by");

            migrationBuilder.RenameIndex(
                name: "IX_AssetShares_AssetId",
                table: "asset_shares",
                newName: "IX_asset_shares_asset_id");

            migrationBuilder.AddColumn<int>(
                name: "SharedByUserUserId",
                table: "asset_shares",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "SharedWithUserUserId",
                table: "asset_shares",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddPrimaryKey(
                name: "PK_asset_shares",
                table: "asset_shares",
                column: "share_id");

            migrationBuilder.CreateIndex(
                name: "IX_asset_shares_SharedByUserUserId",
                table: "asset_shares",
                column: "SharedByUserUserId");

            migrationBuilder.CreateIndex(
                name: "IX_asset_shares_SharedWithUserUserId",
                table: "asset_shares",
                column: "SharedWithUserUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_asset_shares_assets_asset_id",
                table: "asset_shares",
                column: "asset_id",
                principalTable: "assets",
                principalColumn: "asset_id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_asset_shares_users_SharedByUserUserId",
                table: "asset_shares",
                column: "SharedByUserUserId",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_asset_shares_users_SharedWithUserUserId",
                table: "asset_shares",
                column: "SharedWithUserUserId",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
