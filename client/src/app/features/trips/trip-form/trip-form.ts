import { Component, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { merge } from 'rxjs';
import { DestinationsService } from '../../../core/services/destinations.service';
import { TripsService, buildDaysFromRange } from '../../../core/services/trips.service';
import { Destination } from '../../../core/models/destination.model';
import { TripDay, TripItem } from '../../../core/models/trip.model';
import { endAfterStartValidator } from '../trip-form.validators';

@Component({
  selector: 'app-trip-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './trip-form.html',
  styleUrl: './trip-form.scss',
})
export class TripForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly tripsService = inject(TripsService);
  private readonly destinationsService = inject(DestinationsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly destinations = toSignal(this.destinationsService.getAll(), {
    initialValue: [] as Destination[],
  });

  // null = create mode; number = edit mode
  protected editId: number | null = null;
  protected submitted = false;
  protected readonly pending = signal(false);
  protected readonly loadError = signal<string | null>(null);

  /** Preserve itinerary items across metadata edits (form only edits day titles). */
  private existingDays: TripDay[] = [];

  /**
   * Typed Reactive Form.
   * nonNullable: controls always have a value type (no null), closer to required fields.
   * days: FormArray — one group per trip day; rebuilt when dates change.
   */
  protected readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      destinationId: [0, [Validators.required, Validators.min(1)]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      days: this.fb.nonNullable.array([this.createDayGroup(1)]),
    },
    { validators: endAfterStartValidator },
  );

  protected get days(): FormArray {
    return this.form.controls.days;
  }

  constructor() {
    // merge both date streams; takeUntilDestroyed unsubscribes when the component is destroyed.
    merge(this.form.controls.startDate.valueChanges, this.form.controls.endDate.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.syncDaysFromDates());
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    const id = Number(idParam);
    this.tripsService.getById(id).subscribe({
      next: (trip) => {
        if (!trip) {
          void this.router.navigate(['/trips']);
          return;
        }

        this.editId = id;
        this.existingDays = trip.days.map((day) => ({
          ...day,
          items: [...day.items],
        }));

        this.form.patchValue({
          name: trip.name,
          destinationId: trip.destinationId,
          startDate: trip.startDate,
          endDate: trip.endDate,
        });
        this.replaceDays(
          trip.days.map((day) => ({ dayNumber: day.dayNumber, title: day.title })),
        );
      },
      error: () => {
        this.loadError.set('Could not load this trip.');
      },
    });
  }

  protected onSubmit(): void {
    this.submitted = true;
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    const payload = {
      name: value.name.trim(),
      destinationId: Number(value.destinationId),
      startDate: value.startDate,
      endDate: value.endDate,
      days: value.days.map((day, index) => ({
        dayNumber: index + 1,
        title: day.title.trim() || `Day ${index + 1}`,
        items: (this.existingDays[index]?.items ?? []) as TripItem[],
      })),
    };

    this.pending.set(true);
    const request$ =
      this.editId === null
        ? this.tripsService.create(payload)
        : this.tripsService.update(this.editId, payload);

    request$.subscribe({
      next: () => {
        void this.router.navigate(['/trips']);
      },
      error: () => {
        this.pending.set(false);
        this.loadError.set('Could not save the trip.');
      },
    });
  }

  private createDayGroup(dayNumber: number, title = `Day ${dayNumber}`) {
    return this.fb.nonNullable.group({
      title: [title, [Validators.required, Validators.minLength(2)]],
    });
  }

  private replaceDays(days: { dayNumber: number; title: string }[]): void {
    const array = this.fb.nonNullable.array(
      days.map((day) => this.createDayGroup(day.dayNumber, day.title)),
    );
    this.form.setControl('days', array);
  }

  private syncDaysFromDates(): void {
    if (this.form.hasError('endBeforeStart')) {
      return;
    }

    const start = this.form.controls.startDate.value;
    const end = this.form.controls.endDate.value;
    if (!start || !end) {
      return;
    }

    const built = buildDaysFromRange(start, end);
    if (built.length === 0) {
      return;
    }

    // Preserve titles when the day count stays the same.
    const current = this.days.getRawValue();
    const next = built.map((day, index) => ({
      dayNumber: day.dayNumber,
      title: current[index]?.title ?? day.title,
    }));

    this.replaceDays(next);
  }
}
