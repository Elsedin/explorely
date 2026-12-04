import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Destination } from '../models/destination.model';
import { DestinationsService } from './destinations.service';

const STORAGE_KEY = 'explorely.favorites';

function loadFavoriteIds(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return new Set();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return new Set();
    }

    return new Set(parsed.filter((value): value is number => typeof value === 'number'));
  } catch {
    // Corrupt or unavailable storage should not break the app.
    return new Set();
  }
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly destinationsService = inject(DestinationsService);

  // Set of destination IDs. We replace the Set on every change (immutable update).
  private readonly ids = signal<Set<number>>(loadFavoriteIds());

  readonly favoriteIds = this.ids.asReadonly();
  readonly count = computed(() => this.ids().size);

  private readonly allDestinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  // Destinations that are currently favorited — used by the Favorites page.
  readonly favoriteDestinations = computed(() => {
    const ids = this.ids();
    return this.allDestinations().filter((destination) => ids.has(destination.id));
  });

  // Side effect: whenever ids() changes, persist to localStorage.
  // effect (not computed) because writing to localStorage is a side effect.
  private readonly persist = effect(() => {
    const ids = [...this.ids()];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  });

  isFavorite(id: number): boolean {
    return this.ids().has(id);
  }

  toggle(id: number): void {
    this.ids.update((current) => {
      // Always create a new Set so Angular detects the signal change.
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }
}
