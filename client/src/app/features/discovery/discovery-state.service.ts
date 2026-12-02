import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DestinationsService } from '../../core/services/destinations.service';
import { Destination, REGIONS, Region } from '../../core/models/destination.model';

export type RegionFilter = Region | 'All';
export type CategoryFilter = string | 'All';
export type SortOption = 'rating' | 'name';

@Injectable({ providedIn: 'root' })
export class DiscoveryStateService {
  private readonly destinationsService = inject(DestinationsService);

  readonly regionOptions: RegionFilter[] = ['All', ...REGIONS];

  // Writable state. Components call setters; they do not mutate these directly.
  private readonly selectedRegion = signal<RegionFilter>('All');
  private readonly selectedCategory = signal<CategoryFilter>('All');
  private readonly sortBy = signal<SortOption>('rating');

  // Read-only views for templates (components should not call .set() on these).
  readonly region = this.selectedRegion.asReadonly();
  readonly category = this.selectedCategory.asReadonly();
  readonly sort = this.sortBy.asReadonly();

  private readonly allDestinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  // Derived from data so new categories appear automatically when the dataset grows.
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

    const filtered = this.allDestinations().filter((destination) => {
      const matchesRegion = region === 'All' || destination.region === region;
      // includes(): a destination can belong to several categories.
      const matchesCategory = category === 'All' || destination.categories.includes(category);
      return matchesRegion && matchesCategory;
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
}
