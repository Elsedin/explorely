using Explorely.Api.Data;
using Explorely.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorely.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class FavoritesController(ExplorelyDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<FavoriteIdsDto>> GetAll(CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var ids = await db.Favorites
            .AsNoTracking()
            .Where(favorite => favorite.UserId == userId)
            .OrderBy(favorite => favorite.DestinationId)
            .Select(favorite => favorite.DestinationId)
            .ToListAsync(cancellationToken);

        return Ok(new FavoriteIdsDto(ids));
    }

    [HttpPost("{destinationId:int}")]
    public async Task<IActionResult> Add(int destinationId, CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var destinationExists = await db.Destinations
            .AnyAsync(destination => destination.Id == destinationId, cancellationToken);
        if (!destinationExists)
        {
            return NotFound(new { message = "Destination not found." });
        }

        var already = await db.Favorites.AnyAsync(
            favorite => favorite.UserId == userId && favorite.DestinationId == destinationId,
            cancellationToken);

        if (!already)
        {
            db.Favorites.Add(new Favorite
            {
                UserId = userId.Value,
                DestinationId = destinationId,
            });
            await db.SaveChangesAsync(cancellationToken);
        }

        return NoContent();
    }

    [HttpDelete("{destinationId:int}")]
    public async Task<IActionResult> Remove(int destinationId, CancellationToken cancellationToken)
    {
        var userId = UserContext.GetUserId(User);
        if (userId is null)
        {
            return Unauthorized();
        }

        var favorite = await db.Favorites.FirstOrDefaultAsync(
            item => item.UserId == userId && item.DestinationId == destinationId,
            cancellationToken);

        if (favorite is not null)
        {
            db.Favorites.Remove(favorite);
            await db.SaveChangesAsync(cancellationToken);
        }

        return NoContent();
    }
}
