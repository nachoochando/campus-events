import { Component, OnInit, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { EventApi } from '../event-api';
import { futureDate } from '../future-date.validator';
import { HasUnsavedChanges } from '../unsaved-changes.guard';

export const DESCRIPTION_MAX = 500;

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-event-form',
  styleUrl: './event-form.css',
  templateUrl: './event-form.html',
})
export class EventForm implements OnInit, HasUnsavedChanges {
  private api = inject(EventApi);
  private router = inject(Router);

  id = input<string>();
  // Task 5: /events/new?copyFrom=6 opens the form with a copy of event 6
  copyFrom = input<string>();

  serverError = signal<string | null>(null);
  saving = signal(false);
  copiedTitle = signal<string | null>(null);
  readonly descriptionMax = DESCRIPTION_MAX;

  form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(DESCRIPTION_MAX)],
    }),
    date: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, futureDate],
    }),
    location: new FormControl('', { nonNullable: true }),
    capacity: new FormControl(20, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
  });

  // Task 4: number of characters, updated every time the description changes
  descriptionLength = toSignal(
    this.form.controls.description.valueChanges.pipe(map((text) => text.length)),
    { initialValue: 0 },
  );

  ngOnInit() {
    const id = this.id();
    const copyFrom = this.copyFrom();
    if (id) {
      this.api.getOne(Number(id)).subscribe((event) => {
        this.form.setValue({
          title: event.title,
          description: event.description,
          date: event.date,
          location: event.location,
          capacity: event.capacity,
        });
      });
    } else if (copyFrom) {
      this.api.getOne(Number(copyFrom)).subscribe((event) => {
        this.copiedTitle.set(event.title);
        this.form.setValue({
          title: `${event.title} (copy)`,
          description: event.description,
          date: '',
          location: event.location,
          capacity: event.capacity,
        });
      });
    }
  }

  hasUnsavedChanges() {
    return this.form.dirty;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.serverError.set(null);

    const data = this.form.getRawValue();
    const id = this.id();
    const request = id ? this.api.update(Number(id), data) : this.api.create(data);

    request.subscribe({
      next: (event) => {
        // Saved: nothing is "unsaved" any more, so the guard must let us go
        this.form.markAsPristine();
        this.router.navigate(['/events', event.id]);
      },
      error: (err) => {
        this.serverError.set(err.error?.error ?? 'Something went wrong. Try again.');
        this.saving.set(false);
      },
    });
  }
}
