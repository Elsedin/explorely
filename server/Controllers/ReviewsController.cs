using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Explorely.Api.Data;
using Explorely.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorely.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReviewsController(ExplorelyDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ReviewDto>>> GetByDestination(
        [FromQuery] int destinationId,
        CancellationToken cancellationToken)
    {
        if (destinationId < 1)
        {
            return BadRequest(new { message = "destinationId is required." });
        }

        var reviews = await db.Reviews
            .AsNoTracking()
            .Include(review => review.User)
            .Where(review => review.DestinationId == destinationId)
            .OrderByDescending(review => review.CreatedAtUtc)
            .Select(review => new ReviewDto(
                review.Id,
                review.DestinationId,
                review.Rating,
                review.Comment,
                review.User.DisplayName,
                review.CreatedAtUtc
            ))
            .ToListAsync(cancellationToken);

        return Ok(reviews);
    }

    [HttpGet("stats")]
    public async Task<ActionResult<ReviewStatsDto>> GetStats(CancellationToken cancellationToken)
    {
        var reviews = await db.Reviews
            .AsNoTracking()
            .Include(review => review.Destination)
            .ToListAsync(cancellationToken);

        var total = reviews.Count;
        var average = total == 0 ? 0 : Math.Round(reviews.Average(review => review.Rating), 1);

        var byRegion = reviews
            .GroupBy(review => review.Destination.Region)
            .Select(group => new RegionCountDto(group.Key, group.Count()))
            .OrderByDescending(item => item.Count)
            .ToList();

        return Ok(new ReviewStatsDto(total, average, byRegion));
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<ReviewDto>> Create(
        [FromBody] CreateReviewRequest request,
        CancellationToken cancellationToken)
    {
        if (request.Rating is < 1 or > 5)
        {
            return BadRequest(new { message = "Rating must be between 1 and 5." });
        }

        var comment = (request.Comment ?? string.Empty).Trim();
        if (comment.Length is < 3 or > 500)
        {
            return BadRequest(new { message = "Comment must be between 3 and 500 characters." });
        }

        var destinationExists = await db.Destinations
            .AnyAsync(destination => destination.Id == request.DestinationId, cancellationToken);
        if (!destinationExists)
        {
            return NotFound(new { message = "Destination not found." });
        }

        var userId = GetUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        var user = await db.Users.FirstOrDefaultAsync(item => item.Id == userId, cancellationToken);
        if (user is null)
        {
            return Unauthorized();
        }

        var review = new Review
        {
            DestinationId = request.DestinationId,
            UserId = user.Id,
            Rating = request.Rating,
            Comment = comment,
            CreatedAtUtc = DateTime.UtcNow,
        };

        db.Reviews.Add(review);
        await db.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(
            nameof(GetByDestination),
            new { destinationId = review.DestinationId },
            new ReviewDto(
                review.Id,
                review.DestinationId,
                review.Rating,
                review.Comment,
                user.DisplayName,
                review.CreatedAtUtc
            )
        );
    }

    private int? GetUserId()
    {
        var raw =
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        return int.TryParse(raw, out var userId) ? userId : null;
    }
}
