import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Destination } from '../../../core/models/destination.model';
import { FavoritesService } from '../../../core/services/favorites.service';

@Component({
  selector: 'app-destination-card',
  imports: [RouterLink],
  templateUrl: './destination-card.html',
  styleUrl: './destination-card.scss',
})
export class DestinationCard {
  private readonly favoritesService = inject(FavoritesService);
  private readonly router = inject(Router);

  readonly destination = input.required<Destination>();

  protected isFavorite(): boolean {
    return this.favoritesService.isFavorite(this.destination().id);
  }

  protected toggleFavorite(event: Event): void {
    // Stop the click from also triggering the title link navigation.
    event.preventDefault();
    event.stopPropagation();

    const id = this.destination().id;
    if (!this.favoritesService.toggle(id)) {
      void this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/destinations/${id}` },
      });
    }
  }
}
