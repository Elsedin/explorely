import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith } from 'rxjs';
import { DestinationsService } from '../../core/services/destinations.service';
import { Destination, REGIONS, Region } from '../../core/models/destination.model';

export type RegionFilter = Region | 'All';
export type CategoryFilter = string | 'All';
export type SortOption = 'rating' | 'name';
export type LoadStatus = 'loading' | 'ready' | 'error';

interface DestinationsLoad {
  status: LoadStatus;
  items: Destination[];
}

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

  /**
   * One HTTP stream → three UI states:
   * startWith(loading) → map(ready) → catchError(error).
   * Without catchError, a failed API leaves an empty list with no explanation.
   */
  private readonly loadResult = toSignal(
    this.destinationsService.getAll().pipe(
      map(
        (items): DestinationsLoad => ({
          status: 'ready',
          items,
        }),
      ),
      startWith({ status: 'loading', items: [] } satisfies DestinationsLoad),
      catchError(() => of({ status: 'error', items: [] } satisfies DestinationsLoad)),
    ),
    { initialValue: { status: 'loading', items: [] } satisfies DestinationsLoad },
  );

  readonly loadStatus = computed(() => this.loadResult().status);

  private readonly allDestinations = computed(() => this.loadResult().items);

  // --- RxJS bridge for search ---
  private readonly debouncedSearch = toSignal(
    toObservable(this.searchQuery).pipe(debounceTime(300), distinctUntilChanged()),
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
