import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    title: 'EventFlow — Dashboard',
    data: { title: 'Dashboard' },
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.DashboardComponent),
  },
  {
    path: 'events',
    data: { title: 'Events' },
    children: [
      {
        path: '',
        title: 'EventFlow — Events',
        data: { title: 'Events' },
        loadComponent: () => import('./features/events/events').then((m) => m.EventsComponent),
      },
      {
        path: 'new',
        title: 'EventFlow — Create Event',
        data: { title: 'Create Event' },
        loadComponent: () =>
          import('./features/events/event-form').then((m) => m.EventFormComponent),
      },
      {
        path: ':id',
        title: 'EventFlow — Event Details',
        data: { title: 'Event Details' },
        loadComponent: () =>
          import('./features/events/event-detail').then((m) => m.EventDetailComponent),
      },
      {
        path: ':id/edit',
        title: 'EventFlow — Edit Event',
        data: { title: 'Edit Event' },
        loadComponent: () =>
          import('./features/events/event-form').then((m) => m.EventFormComponent),
      },
    ],
  },
  {
    path: 'venues',
    title: 'EventFlow — Venues',
    data: { title: 'Venues' },
    loadComponent: () => import('./features/venues/venues').then((m) => m.VenuesComponent),
  },
  {
    path: 'speakers',
    title: 'EventFlow — Speakers',
    data: { title: 'Speakers' },
    loadComponent: () => import('./features/speakers/speakers').then((m) => m.SpeakersComponent),
  },
  {
    path: 'sessions',
    title: 'EventFlow — Sessions',
    data: { title: 'Sessions' },
    loadComponent: () => import('./features/sessions/sessions').then((m) => m.SessionsComponent),
  },
  {
    path: 'registrations',
    title: 'EventFlow — Registrations',
    data: { title: 'Registrations' },
    loadComponent: () =>
      import('./features/registrations/registrations').then((m) => m.RegistrationsComponent),
  },
  {
    path: '**',
    title: 'EventFlow — Page Not Found',
    data: { title: 'Page Not Found' },
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFoundComponent),
  },
];
