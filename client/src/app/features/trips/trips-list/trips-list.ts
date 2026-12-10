import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { DestinationsService } from '../../../core/services/destinations.service';
import { TripsService } from '../../../core/services/trips.service';
import { Destination } from '../../../core/models/destination.model';

@Component({
  selector: 'app-trips-list',
  imports: [RouterLink],
  templateUrl: './trips-list.html',
  styleUrl: './trips-list.scss',
})
export class TripsList {
  private readonly tripsService = inject(TripsService);
  private readonly destinationsService = inject(DestinationsService);

  private readonly destinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  protected readonly trips = this.tripsService.trips;

  protected readonly tripsView = computed(() => {
    const byId = new Map(this.destinations().map((destination) => [destination.id, destination]));

    return this.trips().map((trip) => ({
      ...trip,
      destinationName: byId.get(trip.destinationId)?.name ?? 'Unknown destination',
    }));
  });

  protected deleteTrip(id: number): void {
    this.tripsService.delete(id).subscribe();
  }
}
