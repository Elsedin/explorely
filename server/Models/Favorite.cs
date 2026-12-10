namespace Explorely.Api.Models;

public class Favorite
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int DestinationId { get; set; }
    public Destination Destination { get; set; } = null!;
}

public record FavoriteIdsDto(IReadOnlyList<int> DestinationIds);
