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
            entity.Property(destination => destination.Categories)
                .HasConversion(categoriesConverter)
                .Metadata.SetValueComparer(categoriesComparer);
        });
    }
}
