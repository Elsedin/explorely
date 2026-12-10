import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, of, switchMap, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Trip, TripDay } from '../models/trip.model';
import { AuthService } from './auth.service';

/** Builds empty day slots between two yyyy-mm-dd dates (inclusive). */
export function buildDaysFromRange(startDate: string, endDate: string): TripDay[] {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return [];
  }

  const days: TripDay[] = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    const dayNumber = days.length + 1;
    days.push({
      dayNumber,
      title: `Day ${dayNumber}`,
      items: [],
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

type TripInput = Omit<Trip, 'id'>;

@Injectable({ providedIn: 'root' })
export class TripsService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly url = `${API_BASE_URL}/trips`;

  private readonly tripsSignal = signal<Trip[]>([]);

  readonly trips = this.tripsSignal.asReadonly();
  readonly count = computed(() => this.tripsSignal().length);

  /** Keep a local cache in sync with the signed-in user's API trips. */
  private readonly sync = toSignal(
    toObservable(this.auth.isAuthenticated).pipe(
      switchMap((signedIn) => {
        if (!signedIn) {
          this.tripsSignal.set([]);
          return of([] as Trip[]);
        }

        return this.http.get<Trip[]>(this.url).pipe(
          tap((trips) => this.tripsSignal.set(trips)),
          catchError(() => {
            this.tripsSignal.set([]);
            return of([] as Trip[]);
          }),
        );
      }),
    ),
    { initialValue: [] as Trip[] },
  );

  getById(id: number): Observable<Trip | undefined> {
    return this.http.get<Trip>(`${this.url}/${id}`).pipe(
      catchError((error: { status?: number }) => {
        if (error.status === 404) {
          return of(undefined);
        }
        throw error;
      }),
    );
  }

  create(input: TripInput): Observable<Trip> {
    return this.http.post<Trip>(this.url, input).pipe(
      tap((trip) => this.tripsSignal.update((trips) => [trip, ...trips])),
    );
  }

  update(id: number, input: TripInput): Observable<Trip> {
    return this.http.put<Trip>(`${this.url}/${id}`, input).pipe(
      tap((updated) =>
        this.tripsSignal.update((trips) =>
          trips.map((trip) => (trip.id === id ? updated : trip)),
        ),
      ),
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(
      tap(() =>
        this.tripsSignal.update((trips) => trips.filter((trip) => trip.id !== id)),
      ),
    );
  }

  updateDays(id: number, days: TripDay[]): Observable<Trip> {
    return this.http.put<Trip>(`${this.url}/${id}/days`, { days }).pipe(
      tap((updated) =>
        this.tripsSignal.update((trips) =>
          trips.map((trip) => (trip.id === id ? updated : trip)),
        ),
      ),
    );
  }
}
