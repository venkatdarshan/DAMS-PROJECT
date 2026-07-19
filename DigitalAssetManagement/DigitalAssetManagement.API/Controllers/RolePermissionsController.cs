using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class RolePermissionsController : ControllerBase
    {
        private readonly IRolePermissionService _rolePermissionService;

        public RolePermissionsController(IRolePermissionService rolePermissionService)
        {
            _rolePermissionService = rolePermissionService;
        }

        [HttpPost("assign")]
        public async Task<IActionResult> AssignPermission(AssignPermissionDto dto)
        {
            var result = await _rolePermissionService.AssignPermissionAsync(dto);

            if (result == null)
                return BadRequest(new
                {
                    success = false,
                    message = "Permission already assigned."
                });

            return Ok(new
            {
                success = true,
                message = "Permission assigned successfully.",
                data = result
            });
        }

        [HttpDelete("remove")]
        public async Task<IActionResult> RemovePermission(int roleId, int permissionId)
        {
            var result = await _rolePermissionService.RemovePermissionAsync(roleId, permissionId);

            if (!result)
                return NotFound(new
                {
                    success = false,
                    message = "Role permission not found."
                });

            return Ok(new
            {
                success = true,
                message = "Permission removed successfully."
            });
        }

        [HttpGet("role/{roleId}")]
        public async Task<IActionResult> GetPermissionsByRole(int roleId)
        {
            var result = await _rolePermissionService.GetPermissionsByRoleAsync(roleId);

            return Ok(new
            {
                success = true,
                data = result
            });
        }

        [HttpGet]
        public async Task<IActionResult> GetAllPermissions()
        {
            var result = await _rolePermissionService.GetAllPermissionsAsync();

            return Ok(new
            {
                success = true,
                data = result
            });
        }

        [HttpGet("check")]
        public async Task<IActionResult> CheckPermission(int roleId, string permissionName)
        {
            var result = await _rolePermissionService.CheckPermissionAsync(roleId, permissionName);

            return Ok(new
            {
                success = true,
                hasPermission = result
            });
        }
    }
}