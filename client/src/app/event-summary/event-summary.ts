import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventApi } from '../event-api';
import { EventStats } from '../event-stats';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-event-summary',
  styleUrl: './event-summary.css',
  templateUrl: './event-summary.html',
})
export class EventSummary {
  private api = inject(EventApi);

  stats = signal<EventStats | null>(null);
  error = signal(false);

  constructor() {
    this.api.getStats().subscribe({
      next: (stats) => this.stats.set(stats),
      error: () => this.error.set(true),
    });
  }
}