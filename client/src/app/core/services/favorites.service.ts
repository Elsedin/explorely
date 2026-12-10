import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Destination } from '../models/destination.model';
import { AuthService } from './auth.service';
import { DestinationsService } from './destinations.service';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly destinationsService = inject(DestinationsService);
  private readonly url = `${API_BASE_URL}/favorites`;

  private readonly ids = signal<Set<number>>(new Set());

  readonly favoriteIds = this.ids.asReadonly();
  readonly count = computed(() => this.ids().size);

  private readonly allDestinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  readonly favoriteDestinations = computed(() => {
    const ids = this.ids();
    return this.allDestinations().filter((destination) => ids.has(destination.id));
  });

  /**
   * When auth flips on, load this user's favorites from the API.
   * When auth flips off, clear the local set (no localStorage anymore).
   */
  private readonly sync = toSignal(
    toObservable(this.auth.isAuthenticated).pipe(
      switchMap((signedIn) => {
        if (!signedIn) {
          this.ids.set(new Set());
          return of([] as number[]);
        }

        return this.http.get<{ destinationIds: number[] }>(this.url).pipe(
          map((response) => response.destinationIds),
          tap((destinationIds) => this.ids.set(new Set(destinationIds))),
          catchError(() => {
            this.ids.set(new Set());
            return of([] as number[]);
          }),
        );
      }),
    ),
    { initialValue: [] as number[] },
  );

  isFavorite(id: number): boolean {
    return this.ids().has(id);
  }

  /** @returns false when the user must sign in before toggling. */
  toggle(id: number): boolean {
    if (!this.auth.isAuthenticated()) {
      return false;
    }

    const removing = this.ids().has(id);

    // Optimistic UI update; roll back if the HTTP call fails.
    this.ids.update((current) => {
      const next = new Set(current);
      if (removing) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

    const request$ = removing
      ? this.http.delete<void>(`${this.url}/${id}`)
      : this.http.post<void>(`${this.url}/${id}`, {});

    request$.subscribe({
      error: () => {
        this.ids.update((current) => {
          const next = new Set(current);
          if (removing) {
            next.add(id);
          } else {
            next.delete(id);
          }
          return next;
        });
      },
    });

    return true;
  }
}
