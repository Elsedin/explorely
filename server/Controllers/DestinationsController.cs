using Explorely.Api.Data;
using Explorely.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorely.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DestinationsController(ExplorelyDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Destination>>> GetAll(CancellationToken cancellationToken)
    {
        var destinations = await db.Destinations
            .AsNoTracking()
            .OrderBy(destination => destination.Id)
            .ToListAsync(cancellationToken);

        return Ok(destinations);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Destination>> GetById(int id, CancellationToken cancellationToken)
    {
        var destination = await db.Destinations
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        if (destination is null)
        {
            return NotFound();
        }

        return Ok(destination);
    }
}
