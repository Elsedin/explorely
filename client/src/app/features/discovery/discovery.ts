import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DestinationsService } from '../../core/services/destinations.service';
import { Destination, REGIONS, Region } from '../../core/models/destination.model';
import { DestinationCard } from './destination-card/destination-card';

type RegionFilter = Region | 'All';
type SortOption = 'rating' | 'name';

@Component({
  selector: 'app-discovery',
  imports: [DestinationCard],
  templateUrl: './discovery.html',
  styleUrl: './discovery.scss',
})
export class Discovery {
  private readonly destinationsService = inject(DestinationsService);

  protected readonly regionOptions: RegionFilter[] = ['All', ...REGIONS];

  // UI state. Each signal changes only through explicit user actions.
  protected readonly selectedRegion = signal<RegionFilter>('All');
  protected readonly sortBy = signal<SortOption>('rating');

  private readonly allDestinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  // Derived state: recalculated automatically when any dependency signal changes.
  protected readonly destinations = computed(() => {
    const region = this.selectedRegion();
    const sort = this.sortBy();

    // filter() returns a new array, so sorting it below does not touch allDestinations().
    const filtered = this.allDestinations().filter(
      (destination) => region === 'All' || destination.region === region,
    );

    return filtered.sort((a, b) =>
      sort === 'rating' ? b.rating - a.rating : a.name.localeCompare(b.name),
    );
  });

  protected selectRegion(region: RegionFilter): void {
    this.selectedRegion.set(region);
  }

  protected onSortChange(event: Event): void {
    this.sortBy.set((event.target as HTMLSelectElement).value as SortOption);
  }
}
