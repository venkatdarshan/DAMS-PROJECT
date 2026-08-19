using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DigitalAssetManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class AddIsAiGeneratedToAssetTags : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_ai_generated",
                table: "asset_tags",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "is_ai_generated",
                table: "asset_tags");
        }
    }
}
