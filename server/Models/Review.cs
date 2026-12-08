namespace Explorely.Api.Models;

public class Review
{
    public int Id { get; set; }
    public int DestinationId { get; set; }
    public Destination Destination { get; set; } = null!;
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; }
}

public record CreateReviewRequest(
    int DestinationId,
    int Rating,
    string Comment
);

public record ReviewDto(
    int Id,
    int DestinationId,
    int Rating,
    string Comment,
    string DisplayName,
    DateTime CreatedAtUtc
);

public record ReviewStatsDto(
    int TotalReviews,
    double AverageRating,
    IReadOnlyList<RegionCountDto> ByRegion
);

public record RegionCountDto(string Region, int Count);
