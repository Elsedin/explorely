import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { DestinationsService } from '../../../core/services/destinations.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { Destination } from '../../../core/models/destination.model';
import { DestinationReviews } from '../destination-reviews/destination-reviews';

type DetailState =
  | { status: 'loading' }
  | { status: 'ready'; destination: Destination }
  | { status: 'missing' }
  | { status: 'error' };

@Component({
  selector: 'app-destination-detail',
  imports: [RouterLink, DestinationReviews],
  templateUrl: './destination-detail.html',
  styleUrl: './destination-detail.scss',
})
export class DestinationDetail {
  private readonly destinationsService = inject(DestinationsService);
  private readonly router = inject(Router);
  protected readonly favorites = inject(FavoritesService);

  // Filled from the route parameter ":id" (see withComponentInputBinding in app.config.ts).
  readonly id = input.required<string>();

  private readonly detailState = toSignal(
    toObservable(this.id).pipe(
      switchMap((routeId) =>
        this.destinationsService.getById(Number(routeId)).pipe(
          map((destination): DetailState =>
            destination
              ? { status: 'ready', destination }
              : { status: 'missing' },
          ),
          startWith({ status: 'loading' } satisfies DetailState),
          catchError(() => of({ status: 'error' } satisfies DetailState)),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } satisfies DetailState },
  );

  protected readonly status = computed(() => this.detailState().status);
  protected readonly destination = computed(() => {
    const state = this.detailState();
    return state.status === 'ready' ? state.destination : undefined;
  });

  protected toggleFavorite(): void {
    const destination = this.destination();
    if (!destination) {
      return;
    }

    if (!this.favorites.toggle(destination.id)) {
      void this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/destinations/${destination.id}` },
      });
    }
  }
}
