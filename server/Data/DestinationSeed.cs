using Explorely.Api.Models;

namespace Explorely.Api.Data;

public static class DestinationSeed
{
    public static readonly Destination[] Items =
    [
        new()
        {
            Id = 1,
            Name = "Kyoto",
            Country = "Japan",
            Region = "Asia",
            Categories = ["Culture", "City"],
            Description = "Former imperial capital with hundreds of temples, shrines and traditional wooden districts.",
            ImageUrl = "https://picsum.photos/seed/kyoto/800/600",
            Rating = 4.8,
        },
        new()
        {
            Id = 2,
            Name = "Lisbon",
            Country = "Portugal",
            Region = "Europe",
            Categories = ["City", "Culture"],
            Description = "Hilly coastal capital known for tiled façades, tram lines and seafood.",
            ImageUrl = "https://picsum.photos/seed/lisbon/800/600",
            Rating = 4.6,
        },
        new()
        {
            Id = 3,
            Name = "Cape Town",
            Country = "South Africa",
            Region = "Africa",
            Categories = ["Nature", "City"],
            Description = "City at the foot of Table Mountain, close to wine regions and Atlantic beaches.",
            ImageUrl = "https://picsum.photos/seed/capetown/800/600",
            Rating = 4.7,
        },
        new()
        {
            Id = 4,
            Name = "Banff",
            Country = "Canada",
            Region = "Americas",
            Categories = ["Nature", "Adventure"],
            Description = "Mountain town in the Canadian Rockies with turquoise lakes and hiking trails.",
            ImageUrl = "https://picsum.photos/seed/banff/800/600",
            Rating = 4.9,
        },
        new()
        {
            Id = 5,
            Name = "Queenstown",
            Country = "New Zealand",
            Region = "Oceania",
            Categories = ["Adventure", "Nature"],
            Description = "Adventure capital of New Zealand, set on the shores of Lake Wakatipu.",
            ImageUrl = "https://picsum.photos/seed/queenstown/800/600",
            Rating = 4.7,
        },
        new()
        {
            Id = 6,
            Name = "Dubrovnik",
            Country = "Croatia",
            Region = "Europe",
            Categories = ["Culture", "Beach"],
            Description = "Walled Adriatic old town with sea views, narrow stone streets and fortresses.",
            ImageUrl = "https://picsum.photos/seed/dubrovnik/800/600",
            Rating = 4.8,
        },
    ];
}
