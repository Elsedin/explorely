using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace Explorely.Api.Controllers;

internal static class UserContext
{
    public static int? GetUserId(ClaimsPrincipal user)
    {
        var raw =
            user.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? user.FindFirstValue(JwtRegisteredClaimNames.Sub);

        return int.TryParse(raw, out var userId) ? userId : null;
    }
}
