import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { CreateReviewRequest, Review, ReviewStats } from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/reviews`;

  getByDestination(destinationId: number): Observable<Review[]> {
    return this.http.get<Review[]>(this.url, {
      params: { destinationId },
    });
  }

  getStats(): Observable<ReviewStats> {
    return this.http.get<ReviewStats>(`${this.url}/stats`);
  }

  create(body: CreateReviewRequest): Observable<Review> {
    return this.http.post<Review>(this.url, body);
  }
}
