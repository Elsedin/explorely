import { Injectable, computed, effect, signal } from '@angular/core';
import { Trip, TripDay } from '../models/trip.model';

const STORAGE_KEY = 'explorely.trips';

function loadTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Trip[]) : [];
  } catch {
    return [];
  }
}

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

@Injectable({ providedIn: 'root' })
export class TripsService {
  private readonly tripsSignal = signal<Trip[]>(loadTrips());
  private nextId = this.computeNextId(this.tripsSignal());

  readonly trips = this.tripsSignal.asReadonly();
  readonly count = computed(() => this.tripsSignal().length);

  private readonly persist = effect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tripsSignal()));
  });

  getById(id: number): Trip | undefined {
    return this.tripsSignal().find((trip) => trip.id === id);
  }

  create(input: Omit<Trip, 'id'>): Trip {
    const trip: Trip = { ...input, id: this.nextId++ };
    this.tripsSignal.update((trips) => [...trips, trip]);
    return trip;
  }

  update(id: number, input: Omit<Trip, 'id'>): Trip | undefined {
    let updated: Trip | undefined;

    this.tripsSignal.update((trips) =>
      trips.map((trip) => {
        if (trip.id !== id) {
          return trip;
        }
        updated = { ...input, id };
        return updated;
      }),
    );

    return updated;
  }

  delete(id: number): void {
    this.tripsSignal.update((trips) => trips.filter((trip) => trip.id !== id));
  }

  /** Replaces only the days/itinerary for a trip (used by the drag-and-drop editor). */
  updateDays(id: number, days: TripDay[]): Trip | undefined {
    let updated: Trip | undefined;

    this.tripsSignal.update((trips) =>
      trips.map((trip) => {
        if (trip.id !== id) {
          return trip;
        }
        updated = { ...trip, days };
        return updated;
      }),
    );

    return updated;
  }

  private computeNextId(trips: Trip[]): number {
    return trips.reduce((max, trip) => Math.max(max, trip.id), 0) + 1;
  }
}
