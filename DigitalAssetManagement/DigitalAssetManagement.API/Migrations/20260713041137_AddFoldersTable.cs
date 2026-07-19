using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DigitalAssetManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class AddFoldersTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_assets_folders_FolderId",
                table: "assets");

            migrationBuilder.RenameColumn(
                name: "parent_folder_id",
                table: "folders",
                newName: "ParentFolderId");

            migrationBuilder.RenameColumn(
                name: "folder_name",
                table: "folders",
                newName: "FolderName");

            migrationBuilder.RenameColumn(
                name: "folder_id",
                table: "folders",
                newName: "FolderId");

            migrationBuilder.RenameColumn(
                name: "FolderId",
                table: "assets",
                newName: "folder_id");

            migrationBuilder.RenameIndex(
                name: "IX_assets_FolderId",
                table: "assets",
                newName: "IX_assets_folder_id");

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "folders",
                type: "datetime(6)",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "folders",
                type: "varchar(500)",
                maxLength: 500,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<int>(
                name: "UserId",
                table: "folders",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_folders_ParentFolderId",
                table: "folders",
                column: "ParentFolderId");

            migrationBuilder.CreateIndex(
                name: "IX_folders_UserId",
                table: "folders",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_assets_folders_folder_id",
                table: "assets",
                column: "folder_id",
                principalTable: "folders",
                principalColumn: "FolderId");

            migrationBuilder.AddForeignKey(
                name: "FK_folders_folders_ParentFolderId",
                table: "folders",
                column: "ParentFolderId",
                principalTable: "folders",
                principalColumn: "FolderId");

            migrationBuilder.AddForeignKey(
                name: "FK_folders_users_UserId",
                table: "folders",
                column: "UserId",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_assets_folders_folder_id",
                table: "assets");

            migrationBuilder.DropForeignKey(
                name: "FK_folders_folders_ParentFolderId",
                table: "folders");

            migrationBuilder.DropForeignKey(
                name: "FK_folders_users_UserId",
                table: "folders");

            migrationBuilder.DropIndex(
                name: "IX_folders_ParentFolderId",
                table: "folders");

            migrationBuilder.DropIndex(
                name: "IX_folders_UserId",
                table: "folders");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "folders");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "folders");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "folders");

            migrationBuilder.RenameColumn(
                name: "ParentFolderId",
                table: "folders",
                newName: "parent_folder_id");

            migrationBuilder.RenameColumn(
                name: "FolderName",
                table: "folders",
                newName: "folder_name");

            migrationBuilder.RenameColumn(
                name: "FolderId",
                table: "folders",
                newName: "folder_id");

            migrationBuilder.RenameColumn(
                name: "folder_id",
                table: "assets",
                newName: "FolderId");

            migrationBuilder.RenameIndex(
                name: "IX_assets_folder_id",
                table: "assets",
                newName: "IX_assets_FolderId");

            migrationBuilder.AddForeignKey(
                name: "FK_assets_folders_FolderId",
                table: "assets",
                column: "FolderId",
                principalTable: "folders",
                principalColumn: "folder_id");
        }
    }
}
