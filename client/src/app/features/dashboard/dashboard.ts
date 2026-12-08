import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { DestinationsService } from '../../core/services/destinations.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { ReviewsService } from '../../core/services/reviews.service';
import { TripsService } from '../../core/services/trips.service';
import { Destination } from '../../core/models/destination.model';
import { ReviewStats } from '../../core/models/review.model';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements AfterViewInit, OnDestroy {
  private readonly destinationsService = inject(DestinationsService);
  private readonly favorites = inject(FavoritesService);
  private readonly trips = inject(TripsService);
  private readonly reviewsService = inject(ReviewsService);

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('regionChart');
  private chart: Chart | null = null;
  private viewReady = false;

  protected readonly destinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  protected readonly reviewStats = toSignal(this.reviewsService.getStats(), {
    initialValue: { totalReviews: 0, averageRating: 0, byRegion: [] } as ReviewStats,
  });

  protected readonly favoriteCount = this.favorites.count;
  protected readonly tripCount = this.trips.count;

  protected readonly regionCounts = computed(() => {
    const counts = new Map<string, number>();
    for (const destination of this.destinations()) {
      counts.set(destination.region, (counts.get(destination.region) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count);
  });

  private readonly chartEffect = effect(() => {
    const rows = this.regionCounts();
    if (!this.viewReady) {
      return;
    }
    this.renderChart(rows);
  });

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderChart(this.regionCounts());
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(rows: { region: string; count: number }[]): void {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) {
      return;
    }

    this.chart?.destroy();

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: rows.map((row) => row.region),
        datasets: [
          {
            label: 'Destinations',
            data: rows.map((row) => row.count),
            backgroundColor: '#0f766e',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 },
          },
        },
      },
    });
  }
}
