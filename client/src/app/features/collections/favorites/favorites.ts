import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../../core/services/favorites.service';
import { DestinationCard } from '../../discovery/destination-card/destination-card';

@Component({
  selector: 'app-favorites',
  imports: [DestinationCard, RouterLink],
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss',
})
export class Favorites {
  protected readonly favorites = inject(FavoritesService);
}
