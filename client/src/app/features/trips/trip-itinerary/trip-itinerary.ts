import { Component, OnInit, inject, signal } from '@angular/core';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  CdkDropListGroup,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Trip, TripDay, TripItem } from '../../../core/models/trip.model';
import { TripsService } from '../../../core/services/trips.service';

@Component({
  selector: 'app-trip-itinerary',
  imports: [RouterLink, FormsModule, CdkDropListGroup, CdkDropList, CdkDrag, CdkDragHandle],
  templateUrl: './trip-itinerary.html',
  styleUrl: './trip-itinerary.scss',
})
export class TripItinerary implements OnInit {
  private readonly tripsService = inject(TripsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected trip: Trip | null = null;

  // Local working copy. CDK mutates item arrays in place during drag,
  // so after each change we write a fresh structure into this signal and persist.
  protected readonly days = signal<TripDay[]>([]);

  // One draft title input per day (index → text). Template-driven for a tiny local UI state.
  protected readonly drafts = signal<Record<number, string>>({});

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.tripsService.getById(id).subscribe({
      next: (trip) => {
        if (!trip) {
          void this.router.navigate(['/trips']);
          return;
        }

        this.trip = trip;
        this.days.set(trip.days.map((day) => ({ ...day, items: [...day.items] })));
      },
      error: () => {
        void this.router.navigate(['/trips']);
      },
    });
  }

  protected onDrop(event: CdkDragDrop<TripItem[]>): void {
    if (event.previousContainer === event.container) {
      // Same day: reorder
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Different day: move between lists (cdkDropListGroup connects them)
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
    }

    this.commit();
  }

  protected addItem(dayIndex: number): void {
    const title = (this.drafts()[dayIndex] ?? '').trim();
    if (!title) {
      return;
    }

    const item: TripItem = {
      id: crypto.randomUUID(),
      title,
    };

    this.days.update((days) =>
      days.map((day, index) =>
        index === dayIndex ? { ...day, items: [...day.items, item] } : day,
      ),
    );

    this.drafts.update((current) => ({ ...current, [dayIndex]: '' }));
    this.commit();
  }

  protected removeItem(dayIndex: number, itemId: string): void {
    this.days.update((days) =>
      days.map((day, index) =>
        index === dayIndex
          ? { ...day, items: day.items.filter((item) => item.id !== itemId) }
          : day,
      ),
    );
    this.commit();
  }

  protected draftFor(dayIndex: number): string {
    return this.drafts()[dayIndex] || '';
  }

  protected setDraft(dayIndex: number, value: string): void {
    this.drafts.update((current) => ({ ...current, [dayIndex]: value }));
  }

  private commit(): void {
    // Clone so signal consumers see a new reference after CDK in-place mutations.
    const next = this.days().map((day) => ({
      ...day,
      items: [...day.items],
    }));
    this.days.set(next);

    if (this.trip) {
      this.tripsService.updateDays(this.trip.id, next).subscribe();
    }
  }
}
