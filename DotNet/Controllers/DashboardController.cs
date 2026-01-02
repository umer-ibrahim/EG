using Backend.Auth;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        [HttpGet]
        [RoleAuthorize("Admin", "User")]
        public IActionResult GetDashboard()
        {
            var role = User.FindFirst(ClaimTypes.Role)?.Value;
            var username = User.FindFirst(JwtRegisteredClaimNames.UniqueName)?.Value;

            if (role == "Admin")
            {
                return Ok(new { message = $"Admin Dashboard", role, content = "Restricted Admin Data" });
            }
            return Ok(new { message = $"User Dashboard", role, content = "Standard User Data" });
        }
    }
}
