import { Component, computed, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CampusEvent } from '../campus-event';

@Component({
  imports: [DatePipe],
  selector: 'app-event-summary',
  styleUrl: './event-summary.css',
  templateUrl: './event-summary.html',
})
export class EventSummary {
  events = input.required<CampusEvent[]>();

  eventCount = computed(() => this.events().length);

  totalCapacity = computed(() => this.events().reduce((sum, e) => sum + e.capacity, 0));

  nextEvent = computed(() => {
    const now = Date.now();
    const upcoming = this.events()
      .filter((e) => new Date(e.date).getTime() >= now)
      .sort((a, b) => a.date.localeCompare(b.date));
    return upcoming[0] ?? null;
  });
}