import { Routes } from '@angular/router';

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
    path: 'favorites',
    loadComponent: () =>
      import('./features/collections/favorites/favorites').then((m) => m.Favorites),
  },
  {
    path: 'trips',
    loadComponent: () => import('./features/trips/trips-list/trips-list').then((m) => m.TripsList),
  },
  {
    path: 'trips/new',
    loadComponent: () => import('./features/trips/trip-form/trip-form').then((m) => m.TripForm),
  },
  {
    path: 'trips/:id/edit',
    loadComponent: () => import('./features/trips/trip-form/trip-form').then((m) => m.TripForm),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
