import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'destinations',
    loadComponent: () => import('./features/discovery/discovery').then((m) => m.Discovery),
  },
  {
    path: 'destinations/:id',
    loadComponent: () =>
      import('./features/destinations/destination-detail/destination-detail').then(
        (m) => m.DestinationDetail,
      ),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'favorites',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/collections/favorites/favorites').then((m) => m.Favorites),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'trips',
    canActivate: [authGuard],
    loadComponent: () => import('./features/trips/trips-list/trips-list').then((m) => m.TripsList),
  },
  {
    path: 'trips/new',
    canActivate: [authGuard],
    loadComponent: () => import('./features/trips/trip-form/trip-form').then((m) => m.TripForm),
  },
  {
    // Declared before trips/:id/edit so "itinerary" is not captured as an id.
    path: 'trips/:id/itinerary',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/trips/trip-itinerary/trip-itinerary').then((m) => m.TripItinerary),
  },
  {
    path: 'trips/:id/edit',
    canActivate: [authGuard],
    loadComponent: () => import('./features/trips/trip-form/trip-form').then((m) => m.TripForm),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
