namespace Explorely.Api.Models;

public class Destination
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Region { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string ImageCredit { get; set; } = string.Empty;
    public double Rating { get; set; }

    /// <summary>Stored as JSON array in SQLite, e.g. ["Culture","City"].</summary>
    public List<string> Categories { get; set; } = [];
}
