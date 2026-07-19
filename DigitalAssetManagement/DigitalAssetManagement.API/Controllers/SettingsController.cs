using DigitalAssetManagement.API.DTOs;
using DigitalAssetManagement.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DigitalAssetManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SettingsController : ControllerBase
    {
        private readonly ISettingService _settingService;

        public SettingsController(ISettingService settingService)
        {
            _settingService = settingService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var settings = await _settingService.GetAllAsync();
            return Ok(settings);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var setting = await _settingService.GetByIdAsync(id);

            if (setting == null)
                return NotFound(new
                {
                    success = false,
                    message = "Setting not found."
                });

            return Ok(setting);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(SettingDto dto)
        {
            var setting = await _settingService.CreateAsync(dto);

            return Ok(new
            {
                success = true,
                message = "Setting created successfully.",
                data = setting
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, SettingDto dto)
        {
            var setting = await _settingService.UpdateAsync(id, dto);

            if (setting == null)
                return NotFound(new
                {
                    success = false,
                    message = "Setting not found."
                });

            return Ok(new
            {
                success = true,
                message = "Setting updated successfully.",
                data = setting
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _settingService.DeleteAsync(id);

            if (!deleted)
                return NotFound(new
                {
                    success = false,
                    message = "Setting not found."
                });

            return Ok(new
            {
                success = true,
                message = "Setting deleted successfully."
            });
        }
    }
}