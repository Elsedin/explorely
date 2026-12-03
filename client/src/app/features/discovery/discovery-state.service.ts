import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { DestinationsService } from '../../core/services/destinations.service';
import { Destination, REGIONS, Region } from '../../core/models/destination.model';

export type RegionFilter = Region | 'All';
export type CategoryFilter = string | 'All';
export type SortOption = 'rating' | 'name';

@Injectable({ providedIn: 'root' })
export class DiscoveryStateService {
  private readonly destinationsService = inject(DestinationsService);

  readonly regionOptions: RegionFilter[] = ['All', ...REGIONS];

  // --- Writable UI state (signals) ---
  private readonly selectedRegion = signal<RegionFilter>('All');
  private readonly selectedCategory = signal<CategoryFilter>('All');
  private readonly sortBy = signal<SortOption>('rating');

  // What the user is typing right now. The input field binds to this.
  private readonly searchQuery = signal('');

  // --- Read-only views for templates ---
  readonly region = this.selectedRegion.asReadonly();
  readonly category = this.selectedCategory.asReadonly();
  readonly sort = this.sortBy.asReadonly();
  readonly search = this.searchQuery.asReadonly();

  private readonly allDestinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  // --- RxJS bridge for search ---
  // 1) toObservable(searchQuery): every .set() on searchQuery becomes a stream value
  // 2) debounceTime(300): wait 300ms after the last keystroke before continuing
  // 3) distinctUntilChanged(): skip if the text did not actually change
  // 4) toSignal(...): turn the stream back into a signal that computed() can read
  //
  // Why not filter on searchQuery directly?
  // Typing "Lisbon" would filter 6 times (L, Li, Lis...). Debounce waits until the user pauses.
  private readonly debouncedSearch = toSignal(
    toObservable(this.searchQuery).pipe(
      debounceTime(300),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );

  readonly categoryOptions = computed(() => {
    const unique = new Set(
      this.allDestinations().flatMap((destination) => destination.categories),
    );
    return ['All', ...[...unique].sort()] as CategoryFilter[];
  });

  readonly destinations = computed(() => {
    const region = this.selectedRegion();
    const category = this.selectedCategory();
    const sort = this.sortBy();
    // Important: use debouncedSearch, not searchQuery.
    // The input shows searchQuery immediately; the list updates after the pause.
    const query = this.debouncedSearch().trim().toLowerCase();

    const filtered = this.allDestinations().filter((destination) => {
      const matchesRegion = region === 'All' || destination.region === region;
      const matchesCategory =
        category === 'All' || destination.categories.includes(category);

      const matchesSearch =
        query.length === 0 ||
        destination.name.toLowerCase().includes(query) ||
        destination.country.toLowerCase().includes(query) ||
        destination.description.toLowerCase().includes(query);

      return matchesRegion && matchesCategory && matchesSearch;
    });

    return filtered.sort((a, b) =>
      sort === 'rating' ? b.rating - a.rating : a.name.localeCompare(b.name),
    );
  });

  setRegion(region: RegionFilter): void {
    this.selectedRegion.set(region);
  }

  setCategory(category: CategoryFilter): void {
    this.selectedCategory.set(category);
  }

  setSortBy(sort: SortOption): void {
    this.sortBy.set(sort);
  }

  setSearch(query: string): void {
    this.searchQuery.set(query);
  }
}
