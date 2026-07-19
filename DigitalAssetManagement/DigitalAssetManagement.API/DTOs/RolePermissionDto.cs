namespace DigitalAssetManagement.API.DTOs
{
    public class RolePermissionDto
    {
        public int RolePermissionId { get; set; }

        public int RoleId { get; set; }

        public int PermissionId { get; set; }

        public string RoleName { get; set; } = string.Empty;

        public string PermissionName { get; set; } = string.Empty;
    }
}