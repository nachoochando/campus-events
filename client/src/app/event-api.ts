import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CampusEvent } from './campus-event';
import { EventStats } from './event-stats';

const API_URL = 'http://localhost:3000/api';

@Injectable({
  providedIn: 'root',
})
export class EventApi {
  private http = inject(HttpClient);

  getAll(search = ''): Observable<CampusEvent[]> {
    return this.http.get<CampusEvent[]>(`${API_URL}/events`, {
      params: { q: search },
    });
  }

  getOne(id: number): Observable<CampusEvent> {
    return this.http.get<CampusEvent>(`${API_URL}/events/${id}`);
  }

  getStats(): Observable<EventStats> {
    return this.http.get<EventStats>(`${API_URL}/stats`);
  }
}