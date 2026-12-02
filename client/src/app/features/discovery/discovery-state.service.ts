import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DestinationsService } from '../../core/services/destinations.service';
import { Destination, REGIONS, Region } from '../../core/models/destination.model';

export type RegionFilter = Region | 'All';
export type SortOption = 'rating' | 'name';

@Injectable({ providedIn: 'root' })
export class DiscoveryStateService {
  private readonly destinationsService = inject(DestinationsService);

  readonly regionOptions: RegionFilter[] = ['All', ...REGIONS];

  // Writable state. Components call setRegion / setSortBy; they do not mutate these directly.
  private readonly selectedRegion = signal<RegionFilter>('All');
  private readonly sortBy = signal<SortOption>('rating');

  // Read-only views for templates (components should not call .set() on these).
  readonly region = this.selectedRegion.asReadonly();
  readonly sort = this.sortBy.asReadonly();

  private readonly allDestinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  readonly destinations = computed(() => {
    const region = this.selectedRegion();
    const sort = this.sortBy();

    const filtered = this.allDestinations().filter(
      (destination) => region === 'All' || destination.region === region,
    );

    return filtered.sort((a, b) =>
      sort === 'rating' ? b.rating - a.rating : a.name.localeCompare(b.name),
    );
  });

  setRegion(region: RegionFilter): void {
    this.selectedRegion.set(region);
  }

  setSortBy(sort: SortOption): void {
    this.sortBy.set(sort);
  }
}
