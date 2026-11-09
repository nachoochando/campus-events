import { Component, computed, signal } from '@angular/core';
import { CampusEvent } from '../campus-event';
import { EventCard } from '../event-card/event-card';
import { EventSummary } from '../event-summary/event-summary';

@Component({
    imports: [EventCard, EventSummary],
  selector: 'app-event-list',
  styleUrl: './event-list.css',
  templateUrl: './event-list.html',
})
export class EventList {
  events = signal<CampusEvent[]>([
    {
      id: 1,
      title: 'Welcome party for Erasmus students',
      description: 'Meet the other exchange students, eat pizza and get your welcome pack.',
      date: '2026-10-15T18:00',
      location: 'Main hall, building A',
      capacity: 120,
    },
    {
      id: 2,
      title: 'Hackathon: apps for the city',
      description: 'Build an app that makes life in Kraków easier.',
      date: '2026-11-07T09:00',
      location: 'Lab 204',
      capacity: 40,
    },
    {
      id: 3,
      title: 'Board game night',
      description: '',
      date: '2026-10-22T19:00',
      location: 'Student club',
      capacity: 30,
    },

        {
      id: 4,
      title: 'Erasmus orientation day',
      description: 'Campus tour, student cards and everything you need for your first week.',
      date: '2026-10-01T10:00',
      location: 'Aula, building B',
      capacity: 200,
    },
    {
      id: 5,
      title: 'Pierogi workshop',
      description: 'Learn to make Polish dumplings and eat what you cook.',
      date: '2026-12-02T17:00',
      location: 'Student kitchen, dorm 3',
      capacity: 20,
    },
    {
      id: 6,
      title: 'Trip to the Wieliczka Salt Mine',
      description: 'Bus leaves from the main gate. Bring your student card for the discount.',
      date: '2026-12-13T08:30',
      location: 'Main gate',
      capacity: 50,
    },
    {
      id: 7,
      title: 'Christmas market walk',
      description: '',
      date: '2026-12-18T16:00',
      location: 'Main Square (Rynek)',
      capacity: 25,
    },
  ]);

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