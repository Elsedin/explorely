import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Destination } from '../models/destination.model';

@Injectable({ providedIn: 'root' })
export class DestinationsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/destinations`;

  getAll(): Observable<Destination[]> {
    return this.http.get<Destination[]>(this.url);
  }

  getById(id: number): Observable<Destination | undefined> {
    return this.http.get<Destination>(`${this.url}/${id}`).pipe(
      // Keep the previous mock contract: missing destination => undefined, not a thrown error.
      catchError((error: { status?: number }) => {
        if (error.status === 404) {
          return of(undefined);
        }
        throw error;
      }),
    );
  }
}
