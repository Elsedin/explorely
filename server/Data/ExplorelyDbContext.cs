using System.Text.Json;
using Explorely.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Explorely.Api.Data;

public class ExplorelyDbContext(DbContextOptions<ExplorelyDbContext> options) : DbContext(options)
{
    public DbSet<Destination> Destinations => Set<Destination>();
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Favorite> Favorites => Set<Favorite>();
    public DbSet<Trip> Trips => Set<Trip>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(user => user.Email).IsUnique();
            entity.Property(user => user.Email).HasMaxLength(200).IsRequired();
            entity.Property(user => user.DisplayName).HasMaxLength(80).IsRequired();
            entity.Property(user => user.PasswordHash).IsRequired();
        });

        modelBuilder.Entity<Review>(entity =>
        {
            entity.Property(review => review.Comment).HasMaxLength(500).IsRequired();
            entity.HasOne(review => review.Destination)
                .WithMany()
                .HasForeignKey(review => review.DestinationId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(review => review.User)
                .WithMany()
                .HasForeignKey(review => review.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Favorite>(entity =>
        {
            entity.HasIndex(favorite => new { favorite.UserId, favorite.DestinationId }).IsUnique();
            entity.HasOne(favorite => favorite.User)
                .WithMany()
                .HasForeignKey(favorite => favorite.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(favorite => favorite.Destination)
                .WithMany()
                .HasForeignKey(favorite => favorite.DestinationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        var daysConverter = new ValueConverter<List<TripDayData>, string>(
            days => JsonSerializer.Serialize(days, (JsonSerializerOptions?)null),
            json => JsonSerializer.Deserialize<List<TripDayData>>(json, (JsonSerializerOptions?)null)
                    ?? new List<TripDayData>()
        );

        var daysComparer = new ValueComparer<List<TripDayData>>(
            (left, right) =>
                JsonSerializer.Serialize(left, (JsonSerializerOptions?)null)
                == JsonSerializer.Serialize(right, (JsonSerializerOptions?)null),
            list => JsonSerializer.Serialize(list, (JsonSerializerOptions?)null).GetHashCode(),
            list => JsonSerializer.Deserialize<List<TripDayData>>(
                        JsonSerializer.Serialize(list, (JsonSerializerOptions?)null),
                        (JsonSerializerOptions?)null)
                    ?? new List<TripDayData>()
        );

        modelBuilder.Entity<Trip>(entity =>
        {
            entity.Property(trip => trip.Name).HasMaxLength(120).IsRequired();
            entity.Property(trip => trip.StartDate).HasMaxLength(10).IsRequired();
            entity.Property(trip => trip.EndDate).HasMaxLength(10).IsRequired();
            entity.Property(trip => trip.Days)
                .HasConversion(daysConverter)
                .Metadata.SetValueComparer(daysComparer);
            entity.HasOne(trip => trip.User)
                .WithMany()
                .HasForeignKey(trip => trip.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(trip => trip.Destination)
                .WithMany()
                .HasForeignKey(trip => trip.DestinationId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        var categoriesConverter = new ValueConverter<List<string>, string>(
            categories => JsonSerializer.Serialize(categories, (JsonSerializerOptions?)null),
            json => JsonSerializer.Deserialize<List<string>>(json, (JsonSerializerOptions?)null)
                    ?? new List<string>()
        );

        var categoriesComparer = new ValueComparer<List<string>>(
            (left, right) => left!.SequenceEqual(right!),
            list => list.Aggregate(0, (hash, item) => HashCode.Combine(hash, item.GetHashCode())),
            list => list.ToList()
        );

        modelBuilder.Entity<Destination>(entity =>
        {
            // Keep stable IDs so existing Angular localStorage favorites/trips stay valid.
            entity.Property(destination => destination.Id).ValueGeneratedNever();
            entity.Property(destination => destination.Name).HasMaxLength(120).IsRequired();
            entity.Property(destination => destination.Country).HasMaxLength(120).IsRequired();
            entity.Property(destination => destination.Region).HasMaxLength(40).IsRequired();
            entity.Property(destination => destination.ImageUrl).HasMaxLength(500).IsRequired();
            entity.Property(destination => destination.ImageCredit).HasMaxLength(200).IsRequired();
            entity.Property(destination => destination.Categories)
                .HasConversion(categoriesConverter)
                .Metadata.SetValueComparer(categoriesComparer);
        });
    }
}
