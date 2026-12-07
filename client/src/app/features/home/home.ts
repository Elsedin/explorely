import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { DestinationsService } from '../../core/services/destinations.service';
import { Destination } from '../../core/models/destination.model';
import { DiscoveryStateService } from '../discovery/discovery-state.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly destinationsService = inject(DestinationsService);
  private readonly discoveryState = inject(DiscoveryStateService);
  private readonly router = inject(Router);

  protected search = '';

  private readonly allDestinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  protected readonly featured = computed(() => this.allDestinations().slice(0, 3));

  protected explore(): void {
    const query = this.search.trim();
    if (query) {
      this.discoveryState.setSearch(query);
    }
    void this.router.navigate(['/destinations']);
  }
}
