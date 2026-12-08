using System.ComponentModel.DataAnnotations;

namespace Explorely.Api.Models;

public record RegisterRequest(
    [Required, EmailAddress, MaxLength(200)] string Email,
    [Required, MinLength(6), MaxLength(100)] string Password,
    [Required, MinLength(2), MaxLength(80)] string DisplayName
);

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record AuthResponse(
    string Token,
    string Email,
    string DisplayName,
    DateTime ExpiresAtUtc
);
