import { Component, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { RouterLink } from '@angular/router';
import { CampusEvent } from '../campus-event';
import { EventApi } from '../event-api';
import { EventCard } from '../event-card/event-card';
import { EventSummary } from '../event-summary/event-summary';

@Component({
  imports: [EventCard, EventSummary, RouterLink],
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

  // The server already filters by the search text, here I only sort
  visibleEvents = computed(() => {
    const list = [...this.events()];
    if (this.sortBy() === 'title') {
      return list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list.sort((a, b) => a.date.localeCompare(b.date));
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
    toObservable(this.search)
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((text) =>
          this.api.getAll(text).pipe(
            // If the request fails I return null, so the stream does not die
            catchError(() => of(null)),
          ),
        ),
      )
      .subscribe((events) => {
        if (events === null) {
          this.error.set('Could not load events. Is the server running?');
        } else {
          this.events.set(events);
          this.error.set(null);
        }
        this.loading.set(false);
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