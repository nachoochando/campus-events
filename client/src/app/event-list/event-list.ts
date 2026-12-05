import { Component, computed, inject, signal } from '@angular/core';
import { CampusEvent } from '../campus-event';
import { EventApi } from '../event-api';
import { EventCard } from '../event-card/event-card';
import { EventSummary } from '../event-summary/event-summary';

@Component({
  imports: [EventCard, EventSummary],
  selector: 'app-event-list',
  styleUrl: './event-list.css',
  templateUrl: './event-list.html',
})
export class EventList {
  private api = inject(EventApi);

  events = signal<CampusEvent[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  search = signal('');
  sortBy = signal<'date' | 'title'>('date');
  favourites = signal<number[]>([]);

  visibleEvents = computed(() => {
    const q = this.search().toLowerCase();
    const filtered = this.events().filter((e) => e.title.toLowerCase().includes(q));

    if (this.sortBy() === 'title') {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    return [...filtered].sort((a, b) => a.date.localeCompare(b.date));
  });

  upcomingEvents = computed(() => {
    const now = Date.now();
    return this.visibleEvents().filter((e) => new Date(e.date).getTime() >= now);
  });

  pastEvents = computed(() => {
    const now = Date.now();
    return this.visibleEvents().filter((e) => new Date(e.date).getTime() < now);
  });

  favouriteCount = computed(() => this.favourites().length);

  constructor() {
    this.api.getAll().subscribe({
      next: (events) => {
        this.events.set(events);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load events. Is the server running?');
        this.loading.set(false);
      },
    });
  }

  isFavourite(id: number) {
    return this.favourites().includes(id);
  }

  toggleFavourite(id: number) {
    this.favourites.update((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  }

  onSortChange(value: string) {
    this.sortBy.set(value === 'title' ? 'title' : 'date');
  }
}