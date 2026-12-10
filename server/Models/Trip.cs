namespace Explorely.Api.Models;

public class Trip
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public string Name { get; set; } = string.Empty;
    public int DestinationId { get; set; }
    public Destination Destination { get; set; } = null!;
    public string StartDate { get; set; } = string.Empty;
    public string EndDate { get; set; } = string.Empty;

    /// <summary>JSON array of trip days (titles + itinerary items).</summary>
    public List<TripDayData> Days { get; set; } = [];
}

public class TripDayData
{
    public int DayNumber { get; set; }
    public string Title { get; set; } = string.Empty;
    public List<TripItemData> Items { get; set; } = [];
}

public class TripItemData
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
}

public record TripDto(
    int Id,
    string Name,
    int DestinationId,
    string StartDate,
    string EndDate,
    List<TripDayData> Days
);

public record UpsertTripRequest(
    string Name,
    int DestinationId,
    string StartDate,
    string EndDate,
    List<TripDayData> Days
);

public record UpdateTripDaysRequest(List<TripDayData> Days);
