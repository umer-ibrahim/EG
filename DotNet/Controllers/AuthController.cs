using Backend.Auth;
using Backend.Dtos;
using Backend.Models;
using Backend.Patterns;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUnitOfWork _uow;
        private readonly IJwtTokenService _jwtTokenService;

        public AuthController(IUnitOfWork uow, IJwtTokenService jwtTokenService)
        {
            _uow = uow;
            _jwtTokenService = jwtTokenService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var user = await _uow.Users.GetByUsernameAsync(dto.Username);
            if (user == null)
            {
                return Unauthorized(new { message = "Invalid credentials" });
            }

            bool isValid = false;
            try
            {
                isValid = BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash);
            }
            catch (BCrypt.Net.SaltParseException)
            {
                if (user.PasswordHash == dto.Password)
                {
                    isValid = true;
                    user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);
                    await _uow.Users.UpdateAsync(user);
                }
            }

            if (!isValid)
            {
                return Unauthorized(new { message = "Invalid credentials" });
            }

            var token = _jwtTokenService.GenerateToken(user);
            
            Response.Cookies.Append("authToken", token, new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Strict,
                Expires = DateTimeOffset.UtcNow.AddHours(2)
            });

            return Ok(new { user.Username, user.Role, user.Id });
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            var existing = await _uow.Users.GetByUsernameAsync(dto.Username);
            if (existing != null) return BadRequest(new { message = "Username already exists" });

            if (string.IsNullOrEmpty(dto.Role)) dto.Role = "User";

            var user = new User
            {
                Username = dto.Username,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = dto.Role
            };

            await _uow.Users.AddAsync(user);
            return Ok(new { message = "User registered successfully" });
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("authToken");
            return Ok(new { message = "Logged out successfully" });
        }
    }
}
