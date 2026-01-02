using Backend.Auth;
using Backend.Dtos;
using Backend.Models;
using Backend.Patterns;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IUnitOfWork _uow;

        public UsersController(IUnitOfWork uow)
        {
            _uow = uow;
        }

        [HttpGet]
        [RoleAuthorize("Admin")]
        public async Task<IActionResult> GetAll()
        {
            var users = await _uow.Users.GetAllAsync();
            return Ok(users);
        }

        [HttpGet("{id}")]
        [RoleAuthorize("Admin", "User")]
        public async Task<IActionResult> GetById(string id)
        {
            // Owner check or Admin
            var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            if (role != "Admin" && currentUserId != id)
            {
                return Forbid();
            }

            var user = await _uow.Users.GetByIdAsync(id);
            if (user == null) return NotFound();

            return Ok(user);
        }

        [HttpPut("{id}")]
        [RoleAuthorize("Admin", "User")]
        public async Task<IActionResult> Update(string id, [FromBody] UserDto dto)
        {
             var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
             var role = User.FindFirst(ClaimTypes.Role)?.Value;

             if (role != "Admin" && currentUserId != id)
             {
                 return Forbid();
             }

             var user = await _uow.Users.GetByIdAsync(id);
             if (user == null) return NotFound();

             // Update fields
             user.Email = dto.Email;
             if (!string.IsNullOrEmpty(dto.Role) && role == "Admin") // Only Admin can change role
             {
                 user.Role = dto.Role;
             }
             // For simplicity, not updating username/password here as it complicates lookup

             await _uow.Users.UpdateAsync(user);
             return Ok(user);
        }

        [HttpDelete("{id}")]
        [RoleAuthorize("Admin")]
        public async Task<IActionResult> Delete(string id)
        {
            await _uow.Users.DeleteAsync(id);
            return NoContent();
        }
    }
}
