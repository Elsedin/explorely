# Explorely

Travel discovery and trip planning portfolio app.

**Stack:** Angular 21 (Signals, Reactive Forms, CDK drag-drop, Chart.js) + ASP.NET Core Web API (EF Core, SQLite, JWT).

Effort focus: ~80% Angular / ~20% backend.

## Features

- Destination discovery with search, region/category filters, and sorting
- Destination detail, favorites, and trip planner (itinerary drag-and-drop)
- JWT auth (register / login) with protected routes
- Per-user favorites and trips stored in SQLite (not only browser localStorage)
- 24 curated destinations with Unsplash photos and photographer credits
- Destination reviews and a small dashboard with Chart.js
- Loading / error states when the API is offline

## Prerequisites

- Node.js 24+ and npm
- .NET 10 SDK

## Local development (two processes)

### 1. API

```powershell
cd server
dotnet run --launch-profile http
```

Listens on `http://localhost:5246`.

### 2. Angular

```powershell
cd client
npm install
npx ng serve
```

Open `http://localhost:4200`.

Dev API URL is set in `client/src/environments/environment.ts`.

## Tests

```powershell
cd client
npx ng test --watch=false
```

## Production-style single host

Build Angular into `server/wwwroot` and serve UI + API from one ASP.NET process (same origin, `apiBaseUrl: '/api'`).

```powershell
cd client
npm run build:hosted

cd ..\server
dotnet run --launch-profile http
```

Then open `http://localhost:5246` (not `:4200`).

### Deploy notes

1. Set a strong JWT secret via environment variable (overrides `appsettings.json`):

   ```powershell
   $env:Jwt__Key = "your-long-random-production-secret-key"
   $env:ASPNETCORE_ENVIRONMENT = "Production"
   ```

2. If the SPA and API are on **different** origins, set CORS in config or env:

   ```json
   "Cors": {
     "AllowedOrigins": [ "https://your-frontend.example" ]
   }
   ```

   Same-origin hosting via `wwwroot` does not need extra CORS entries for the SPA.

3. Publish the API:

   ```powershell
   cd server
   dotnet publish -c Release -o .\publish
   ```

   Copy a freshly built `wwwroot` into the publish folder (or run `npm run build:hosted` before publish).

4. Hosting options: Azure App Service, Railway, Render, a VPS with nginx reverse proxy, etc. Point the process at the published output and keep SQLite on persistent storage (or switch the connection string to a managed database later).

## Repo layout

```
client/   Angular app
server/   ASP.NET Core Web API (+ optional wwwroot host)
scripts/  sync-wwwroot.mjs — copies the Angular build into server/wwwroot
```

## Suggested commit titles (milestones)

- M0–M6: shell through itinerary drag-and-drop
- M7: destinations API + HttpClient
- M8: JWT auth, interceptor, guards
- M9: reviews + dashboard
- M10: polish (loading/error, a11y, tests)
- M11: environments, hosted build, README
