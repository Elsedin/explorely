using Explorely.Api.Models;

namespace Explorely.Api.Data;

public static class DestinationSeed
{
    // Curated set with Unsplash photos (hotlink + photographer credit in ImageCredit).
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
            ImageUrl = "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Sorasak on Unsplash",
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
            ImageUrl = "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Benedikt Haeuser on Unsplash",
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
            ImageUrl = "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Tobias Reich on Unsplash",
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
            ImageUrl = "https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Jaime Dantas on Unsplash",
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
            ImageUrl = "https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Tobias Keller on Unsplash",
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
            ImageUrl = "https://images.unsplash.com/photo-1555990793-da11153b2473?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Jorge Fernández Salas on Unsplash",
            Rating = 4.8,
        },
        new()
        {
            Id = 7,
            Name = "Tokyo",
            Country = "Japan",
            Region = "Asia",
            Categories = ["City", "Culture"],
            Description = "Vast metropolis where neon neighborhoods sit beside quiet shrines and gardens.",
            ImageUrl = "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Jezael Melgoza on Unsplash",
            Rating = 4.7,
        },
        new()
        {
            Id = 8,
            Name = "Barcelona",
            Country = "Spain",
            Region = "Europe",
            Categories = ["City", "Culture", "Beach"],
            Description = "Mediterranean city famous for Gaudí architecture, markets and beach promenades.",
            ImageUrl = "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Toa Heftiba on Unsplash",
            Rating = 4.6,
        },
        new()
        {
            Id = 9,
            Name = "Marrakech",
            Country = "Morocco",
            Region = "Africa",
            Categories = ["Culture", "City"],
            Description = "Red-walled city of souks, riads and gardens at the edge of the Atlas Mountains.",
            ImageUrl = "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Spencer Davis on Unsplash",
            Rating = 4.5,
        },
        new()
        {
            Id = 10,
            Name = "Patagonia",
            Country = "Argentina",
            Region = "Americas",
            Categories = ["Nature", "Adventure"],
            Description = "Dramatic peaks, glaciers and windswept steppes across the southern Andes.",
            ImageUrl = "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Evgeny Nelmin on Unsplash",
            Rating = 4.9,
        },
        new()
        {
            Id = 11,
            Name = "Sydney",
            Country = "Australia",
            Region = "Oceania",
            Categories = ["City", "Beach"],
            Description = "Harbor city with iconic opera house, coastal walks and surf beaches.",
            ImageUrl = "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Dan Freeman on Unsplash",
            Rating = 4.6,
        },
        new()
        {
            Id = 12,
            Name = "Reykjavík",
            Country = "Iceland",
            Region = "Europe",
            Categories = ["Nature", "Adventure", "City"],
            Description = "Compact capital and gateway to hot springs, lava fields and northern lights.",
            ImageUrl = "https://images.unsplash.com/photo-1476610182048-b716b8518aae?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Willian Justen de Vasconcellos on Unsplash",
            Rating = 4.7,
        },
        new()
        {
            Id = 13,
            Name = "Bali",
            Country = "Indonesia",
            Region = "Asia",
            Categories = ["Beach", "Culture", "Nature"],
            Description = "Island of rice terraces, temples, surf breaks and wellness retreats.",
            ImageUrl = "https://images.unsplash.com/photo-1537996194471-e667f4933a1d?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Artem Beliaikin on Unsplash",
            Rating = 4.6,
        },
        new()
        {
            Id = 14,
            Name = "New York City",
            Country = "United States",
            Region = "Americas",
            Categories = ["City", "Culture"],
            Description = "Dense skyline, museums, parks and neighborhoods that never really sleep.",
            ImageUrl = "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Luca Bravo on Unsplash",
            Rating = 4.5,
        },
        new()
        {
            Id = 15,
            Name = "Zanzibar",
            Country = "Tanzania",
            Region = "Africa",
            Categories = ["Beach", "Culture"],
            Description = "Spice-island beaches, Stone Town alleys and turquoise Indian Ocean water.",
            ImageUrl = "https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Sean Oulashin on Unsplash",
            Rating = 4.6,
        },
        new()
        {
            Id = 16,
            Name = "Santorini",
            Country = "Greece",
            Region = "Europe",
            Categories = ["Beach", "Culture"],
            Description = "Caldera cliffs, whitewashed villages and sunset views over the Aegean.",
            ImageUrl = "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Heidi Kaden on Unsplash",
            Rating = 4.8,
        },
        new()
        {
            Id = 17,
            Name = "Seoul",
            Country = "South Korea",
            Region = "Asia",
            Categories = ["City", "Culture"],
            Description = "Fast-moving capital blending palaces, street food and neon nightlife.",
            ImageUrl = "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by BJORN PETERSON on Unsplash",
            Rating = 4.5,
        },
        new()
        {
            Id = 18,
            Name = "Machu Picchu",
            Country = "Peru",
            Region = "Americas",
            Categories = ["Culture", "Adventure", "Nature"],
            Description = "Incan citadel set high in the Andes above the Urubamba River valley.",
            ImageUrl = "https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Willian Zhang on Unsplash",
            Rating = 4.9,
        },
        new()
        {
            Id = 19,
            Name = "Cairo",
            Country = "Egypt",
            Region = "Africa",
            Categories = ["Culture", "City"],
            Description = "Nile-side megacity and gateway to the Giza pyramids and ancient museums.",
            ImageUrl = "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Spencer Davis on Unsplash",
            Rating = 4.4,
        },
        new()
        {
            Id = 20,
            Name = "Fiji",
            Country = "Fiji",
            Region = "Oceania",
            Categories = ["Beach", "Nature"],
            Description = "Archipelago of coral reefs, turquoise lagoons and island resorts.",
            ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Sean Oulashin on Unsplash",
            Rating = 4.7,
        },
        new()
        {
            Id = 21,
            Name = "Prague",
            Country = "Czechia",
            Region = "Europe",
            Categories = ["City", "Culture"],
            Description = "Gothic bridges, castle views and café culture along the Vltava River.",
            ImageUrl = "https://images.unsplash.com/photo-1541849546-216549ae216d?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Martin Krcho on Unsplash",
            Rating = 4.7,
        },
        new()
        {
            Id = 22,
            Name = "Singapore",
            Country = "Singapore",
            Region = "Asia",
            Categories = ["City", "Culture"],
            Description = "Compact city-state of gardens, hawker centres and futuristic skyline views.",
            ImageUrl = "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Hu Chen on Unsplash",
            Rating = 4.6,
        },
        new()
        {
            Id = 23,
            Name = "Rio de Janeiro",
            Country = "Brazil",
            Region = "Americas",
            Categories = ["Beach", "City", "Adventure"],
            Description = "Coastal megacity framed by granite peaks, samba and long Atlantic beaches.",
            ImageUrl = "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Agustin Diaz on Unsplash",
            Rating = 4.6,
        },
        new()
        {
            Id = 24,
            Name = "Serengeti",
            Country = "Tanzania",
            Region = "Africa",
            Categories = ["Nature", "Adventure"],
            Description = "Vast savanna known for the Great Migration and classic safari landscapes.",
            ImageUrl = "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&h=600&q=80",
            ImageCredit = "Photo by Hu Chen on Unsplash",
            Rating = 4.9,
        },
    ];
}
