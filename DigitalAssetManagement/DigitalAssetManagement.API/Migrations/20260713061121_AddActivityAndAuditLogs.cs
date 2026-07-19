using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DigitalAssetManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class AddActivityAndAuditLogs : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_activity_logs_users_user_id",
                table: "activity_logs");

            migrationBuilder.DropForeignKey(
                name: "FK_audit_logs_users_user_id",
                table: "audit_logs");

            migrationBuilder.DropColumn(
                name: "action",
                table: "audit_logs");

            migrationBuilder.DropColumn(
                name: "activity",
                table: "activity_logs");

            migrationBuilder.RenameColumn(
                name: "user_id",
                table: "audit_logs",
                newName: "UserId");

            migrationBuilder.RenameColumn(
                name: "table_name",
                table: "audit_logs",
                newName: "TableName");

            migrationBuilder.RenameColumn(
                name: "record_id",
                table: "audit_logs",
                newName: "RecordId");

            migrationBuilder.RenameColumn(
                name: "action_time",
                table: "audit_logs",
                newName: "CreatedAt");

            migrationBuilder.RenameColumn(
                name: "audit_id",
                table: "audit_logs",
                newName: "AuditLogId");

            migrationBuilder.RenameIndex(
                name: "IX_audit_logs_user_id",
                table: "audit_logs",
                newName: "IX_audit_logs_UserId");

            migrationBuilder.RenameColumn(
                name: "user_id",
                table: "activity_logs",
                newName: "UserId");

            migrationBuilder.RenameColumn(
                name: "activity_time",
                table: "activity_logs",
                newName: "CreatedAt");

            migrationBuilder.RenameColumn(
                name: "activity_id",
                table: "activity_logs",
                newName: "ActivityLogId");

            migrationBuilder.RenameIndex(
                name: "IX_activity_logs_user_id",
                table: "activity_logs",
                newName: "IX_activity_logs_UserId");

            migrationBuilder.AddColumn<string>(
                name: "NewValues",
                table: "audit_logs",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "OldValues",
                table: "audit_logs",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "Operation",
                table: "audit_logs",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "")
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "Action",
                table: "activity_logs",
                type: "varchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "")
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<int>(
                name: "EntityId",
                table: "activity_logs",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "EntityName",
                table: "activity_logs",
                type: "varchar(100)",
                maxLength: 100,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddForeignKey(
                name: "FK_activity_logs_users_UserId",
                table: "activity_logs",
                column: "UserId",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_audit_logs_users_UserId",
                table: "audit_logs",
                column: "UserId",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_activity_logs_users_UserId",
                table: "activity_logs");

            migrationBuilder.DropForeignKey(
                name: "FK_audit_logs_users_UserId",
                table: "audit_logs");

            migrationBuilder.DropColumn(
                name: "NewValues",
                table: "audit_logs");

            migrationBuilder.DropColumn(
                name: "OldValues",
                table: "audit_logs");

            migrationBuilder.DropColumn(
                name: "Operation",
                table: "audit_logs");

            migrationBuilder.DropColumn(
                name: "Action",
                table: "activity_logs");

            migrationBuilder.DropColumn(
                name: "EntityId",
                table: "activity_logs");

            migrationBuilder.DropColumn(
                name: "EntityName",
                table: "activity_logs");

            migrationBuilder.RenameColumn(
                name: "UserId",
                table: "audit_logs",
                newName: "user_id");

            migrationBuilder.RenameColumn(
                name: "TableName",
                table: "audit_logs",
                newName: "table_name");

            migrationBuilder.RenameColumn(
                name: "RecordId",
                table: "audit_logs",
                newName: "record_id");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "audit_logs",
                newName: "action_time");

            migrationBuilder.RenameColumn(
                name: "AuditLogId",
                table: "audit_logs",
                newName: "audit_id");

            migrationBuilder.RenameIndex(
                name: "IX_audit_logs_UserId",
                table: "audit_logs",
                newName: "IX_audit_logs_user_id");

            migrationBuilder.RenameColumn(
                name: "UserId",
                table: "activity_logs",
                newName: "user_id");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "activity_logs",
                newName: "activity_time");

            migrationBuilder.RenameColumn(
                name: "ActivityLogId",
                table: "activity_logs",
                newName: "activity_id");

            migrationBuilder.RenameIndex(
                name: "IX_activity_logs_UserId",
                table: "activity_logs",
                newName: "IX_activity_logs_user_id");

            migrationBuilder.AddColumn<string>(
                name: "action",
                table: "audit_logs",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "activity",
                table: "activity_logs",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddForeignKey(
                name: "FK_activity_logs_users_user_id",
                table: "activity_logs",
                column: "user_id",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_audit_logs_users_user_id",
                table: "audit_logs",
                column: "user_id",
                principalTable: "users",
                principalColumn: "user_id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
