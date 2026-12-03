import { Component, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { DestinationCard } from './destination-card/destination-card';
import {
  CategoryFilter,
  DiscoveryStateService,
  RegionFilter,
  SortOption,
} from './discovery-state.service';

@Component({
  selector: 'app-discovery',
  imports: [DestinationCard],
  templateUrl: './discovery.html',
  styleUrl: './discovery.scss',
})
export class Discovery {
  private readonly title = inject(Title);

  protected readonly state = inject(DiscoveryStateService);

  private readonly titleEffect = effect(() => {
    const count = this.state.destinations().length;
    const region = this.state.region();
    const label = region === 'All' ? 'Destinations' : region;
    this.title.setTitle(`${label} (${count}) · Explorely`);
  });

  protected selectRegion(region: RegionFilter): void {
    this.state.setRegion(region);
  }

  protected selectCategory(category: CategoryFilter): void {
    this.state.setCategory(category);
  }

  protected onSortChange(event: Event): void {
    this.state.setSortBy((event.target as HTMLSelectElement).value as SortOption);
  }

  // (input) fires on every keystroke. We store the raw text immediately so the
  // input stays responsive. Debouncing happens inside DiscoveryStateService.
  protected onSearchInput(event: Event): void {
    this.state.setSearch((event.target as HTMLInputElement).value);
  }
}
