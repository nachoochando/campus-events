import { Routes } from '@angular/router';
import { EventList } from './event-list/event-list';
import { EventDetail } from './event-detail/event-detail';
import { EventForm } from './event-form/event-form';
import { NotFound } from './not-found/not-found';
import { unsavedChangesGuard } from './unsaved-changes.guard';

export const routes: Routes = [
  { path: '', component: EventList, title: 'Campus Events' },
  {
    path: 'events/new',
    component: EventForm,
    title: 'New event',
    canDeactivate: [unsavedChangesGuard],
  },
  { path: 'events/:id', component: EventDetail, title: 'Event details' },
  {
    path: 'events/:id/edit',
    component: EventForm,
    title: 'Edit event',
    canDeactivate: [unsavedChangesGuard],
  },
  { path: '**', component: NotFound, title: 'Page not found' },
];
