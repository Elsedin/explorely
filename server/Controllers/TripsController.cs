using Explorely.Api.Data;
using Explorely.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorely.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TripsController(ExplorelyDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TripDto>>> GetAll(CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var trips = await db.Trips
            .AsNoTracking()
            .Where(trip => trip.UserId == userId)
            .OrderByDescending(trip => trip.Id)
            .ToListAsync(cancellationToken);

        return Ok(trips.Select(ToDto));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TripDto>> GetById(int id, CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var trip = await db.Trips
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == id && item.UserId == userId, cancellationToken);

        return trip is null ? NotFound() : Ok(ToDto(trip));
    }

    [HttpPost]
    public async Task<ActionResult<TripDto>> Create(
        [FromBody] UpsertTripRequest request,
        CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var validationError = await ValidateRequest(request, cancellationToken);
        if (validationError is not null)
        {
            return validationError;
        }

        var trip = new Trip
        {
            UserId = userId.Value,
            Name = request.Name.Trim(),
            DestinationId = request.DestinationId,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Days = NormalizeDays(request.Days),
        };

        db.Trips.Add(trip);
        await db.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = trip.Id }, ToDto(trip));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<TripDto>> Update(
        int id,
        [FromBody] UpsertTripRequest request,
        CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var trip = await db.Trips.FirstOrDefaultAsync(
            item => item.Id == id && item.UserId == userId,
            cancellationToken);

        if (trip is null)
        {
            return NotFound();
        }

        var validationError = await ValidateRequest(request, cancellationToken);
        if (validationError is not null)
        {
            return validationError;
        }

        // Keep existing itinerary items when the day count stays the same.
        var nextDays = MergeDays(trip.Days, NormalizeDays(request.Days));

        trip.Name = request.Name.Trim();
        trip.DestinationId = request.DestinationId;
        trip.StartDate = request.StartDate;
        trip.EndDate = request.EndDate;
        trip.Days = nextDays;

        await db.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(trip));
    }

    [HttpPut("{id:int}/days")]
    public async Task<ActionResult<TripDto>> UpdateDays(
        int id,
        [FromBody] UpdateTripDaysRequest request,
        CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var trip = await db.Trips.FirstOrDefaultAsync(
            item => item.Id == id && item.UserId == userId,
            cancellationToken);

        if (trip is null)
        {
            return NotFound();
        }

        trip.Days = NormalizeDays(request.Days);
        await db.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(trip));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var trip = await db.Trips.FirstOrDefaultAsync(
            item => item.Id == id && item.UserId == userId,
            cancellationToken);

        if (trip is null)
        {
            return NotFound();
        }

        db.Trips.Remove(trip);
        await db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private async Task<ActionResult?> ValidateRequest(
        UpsertTripRequest request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Name) || request.Name.Trim().Length < 3)
        {
            return BadRequest(new { message = "Name must be at least 3 characters." });
        }

        if (string.IsNullOrWhiteSpace(request.StartDate) || string.IsNullOrWhiteSpace(request.EndDate))
        {
            return BadRequest(new { message = "Start and end dates are required." });
        }

        if (string.CompareOrdinal(request.EndDate, request.StartDate) < 0)
        {
            return BadRequest(new { message = "End date must be on or after start date." });
        }

        var destinationExists = await db.Destinations
            .AnyAsync(destination => destination.Id == request.DestinationId, cancellationToken);

        return destinationExists
            ? null
            : NotFound(new { message = "Destination not found." });
    }

    private static List<TripDayData> NormalizeDays(IEnumerable<TripDayData>? days)
    {
        return (days ?? [])
            .Select((day, index) => new TripDayData
            {
                DayNumber = index + 1,
                Title = string.IsNullOrWhiteSpace(day.Title) ? $"Day {index + 1}" : day.Title.Trim(),
                Items = (day.Items ?? [])
                    .Where(item => !string.IsNullOrWhiteSpace(item.Title))
                    .Select(item => new TripItemData
                    {
                        Id = string.IsNullOrWhiteSpace(item.Id) ? Guid.NewGuid().ToString() : item.Id,
                        Title = item.Title.Trim(),
                    })
                    .ToList(),
            })
            .ToList();
    }

    private static List<TripDayData> MergeDays(List<TripDayData> existing, List<TripDayData> next)
    {
        return next.Select((day, index) =>
        {
            if (index < existing.Count && existing[index].Items.Count > 0 && day.Items.Count == 0)
            {
                return new TripDayData
                {
                    DayNumber = day.DayNumber,
                    Title = day.Title,
                    Items = existing[index].Items,
                };
            }

            return day;
        }).ToList();
    }

    private static TripDto ToDto(Trip trip) =>
        new(trip.Id, trip.Name, trip.DestinationId, trip.StartDate, trip.EndDate, trip.Days);
}
