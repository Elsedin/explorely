using System.Text;
using Explorely.Api.Data;
using Explorely.Api.Models;
using Explorely.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddDbContext<ExplorelyDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Default") ?? "Data Source=explorely.db"));

builder.Services.AddSingleton<JwtTokenService>();
builder.Services.AddSingleton<PasswordHasher<AppUser>>();

var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key is missing from configuration.");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.FromMinutes(1),
        };
    });

builder.Services.AddAuthorization();

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:4200"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("AppCors", policy =>
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ExplorelyDbContext>();

    if (app.Environment.IsDevelopment())
    {
        // EnsureCreated does not update existing DBs. Local MVP: recreate when schema is behind.
        var created = db.Database.EnsureCreated();
        if (!created)
        {
            try
            {
                _ = db.Users.Any();
                _ = db.Reviews.Any();
                _ = db.Favorites.Any();
                _ = db.Trips.Any();
                _ = db.Destinations.Select(destination => destination.ImageCredit).Any();
            }
            catch
            {
                db.Database.EnsureDeleted();
                db.Database.EnsureCreated();
            }
        }
    }
    else
    {
        db.Database.EnsureCreated();
    }

    // Upsert curated seed so new destinations / image credits appear without wiping users.
    foreach (var item in DestinationSeed.Items)
    {
        var existing = db.Destinations.Find(item.Id);
        if (existing is null)
        {
            db.Destinations.Add(item);
            continue;
        }

        existing.Name = item.Name;
        existing.Country = item.Country;
        existing.Region = item.Region;
        existing.Description = item.Description;
        existing.ImageUrl = item.ImageUrl;
        existing.ImageCredit = item.ImageCredit;
        existing.Rating = item.Rating;
        existing.Categories = item.Categories;
    }

    db.SaveChanges();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AppCors");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Host the Angular production build from wwwroot (same origin as /api).
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapFallbackToFile("index.html");

app.Run();
