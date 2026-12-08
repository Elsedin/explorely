import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { combineLatest, switchMap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ReviewsService } from '../../../core/services/reviews.service';
import { Review } from '../../../core/models/review.model';

@Component({
  selector: 'app-destination-reviews',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './destination-reviews.html',
  styleUrl: './destination-reviews.scss',
})
export class DestinationReviews {
  private readonly reviewsService = inject(ReviewsService);
  private readonly fb = inject(FormBuilder);
  protected readonly auth = inject(AuthService);

  /** Destination id from the parent detail page. */
  readonly destinationId = input.required<number>();

  /** Bumped after a successful create so the list reloads. */
  private readonly reloadTick = signal(0);

  protected readonly reviews = toSignal(
    combineLatest([toObservable(this.destinationId), toObservable(this.reloadTick)]).pipe(
      switchMap(([id]) => this.reviewsService.getByDestination(id)),
    ),
    { initialValue: [] as Review[] },
  );

  protected readonly submitted = signal(false);
  protected readonly pending = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(500)]],
  });

  protected submit(): void {
    this.submitted.set(true);
    this.errorMessage.set(null);

    if (this.form.invalid || !this.auth.isAuthenticated()) {
      return;
    }

    this.pending.set(true);
    const value = this.form.getRawValue();

    this.reviewsService
      .create({
        destinationId: this.destinationId(),
        // <select> values are strings; coerce back to number for the API.
        rating: Number(value.rating),
        comment: value.comment,
      })
      .subscribe({
        next: () => {
          this.pending.set(false);
          this.submitted.set(false);
          this.form.reset({ rating: 5, comment: '' });
          this.reloadTick.update((tick) => tick + 1);
        },
        error: (error: unknown) => {
          this.pending.set(false);
          this.errorMessage.set(this.readError(error));
        },
      });
  }

  private readError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: string } | null;
      if (body?.message) {
        return body.message;
      }
    }
    return 'Could not save the review.';
  }
}
