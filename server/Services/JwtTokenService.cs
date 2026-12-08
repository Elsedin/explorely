using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Explorely.Api.Models;
using Microsoft.IdentityModel.Tokens;

namespace Explorely.Api.Services;

public class JwtTokenService(IConfiguration configuration)
{
    public (string Token, DateTime ExpiresAtUtc) CreateToken(AppUser user)
    {
        var jwtSection = configuration.GetSection("Jwt");
        var key = jwtSection["Key"]
            ?? throw new InvalidOperationException("Jwt:Key is missing from configuration.");
        var issuer = jwtSection["Issuer"] ?? "Explorely";
        var audience = jwtSection["Audience"] ?? "Explorely";
        var expiresHours = int.TryParse(jwtSection["ExpiresHours"], out var hours) ? hours : 12;

        var expiresAtUtc = DateTime.UtcNow.AddHours(expiresHours);
        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            SecurityAlgorithms.HmacSha256
        );

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim("displayName", user.DisplayName),
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiresAtUtc,
            signingCredentials: credentials
        );

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAtUtc);
    }
}
