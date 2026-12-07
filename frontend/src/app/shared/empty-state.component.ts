import { Component, input, output } from '@angular/core';
import {
  EmptyEventIllustrationComponent,
  EmptyRegistrationIllustrationComponent,
  EmptySessionIllustrationComponent,
  EmptySpeakerIllustrationComponent,
  EmptyVenueIllustrationComponent,
} from './illustrations';

export type EmptyStateIcon =
  | 'venue'
  | 'speaker'
  | 'session'
  | 'event'
  | 'registration'
  | 'search'
  | 'calendar'
  | 'inbox';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [
    EmptyVenueIllustrationComponent,
    EmptySpeakerIllustrationComponent,
    EmptySessionIllustrationComponent,
    EmptyEventIllustrationComponent,
    EmptyRegistrationIllustrationComponent,
  ],
  template: `
    <div class="glass animate-fade-in flex flex-col items-center justify-center px-6 py-12 text-center">
      @switch (icon()) {
        @case ('venue') {
          <div class="mb-3" aria-hidden="true">
            <app-empty-venue-illustration [size]="112" />
          </div>
        }
        @case ('speaker') {
          <div class="mb-3" aria-hidden="true">
            <app-empty-speaker-illustration [size]="112" />
          </div>
        }
        @case ('session') {
          <div class="mb-3" aria-hidden="true">
            <app-empty-session-illustration [size]="112" />
          </div>
        }
        @case ('event') {
          <div class="mb-3" aria-hidden="true">
            <app-empty-event-illustration [size]="112" />
          </div>
        }
        @case ('calendar') {
          <div class="mb-3" aria-hidden="true">
            <app-empty-event-illustration [size]="112" />
          </div>
        }
        @case ('registration') {
          <div class="mb-3" aria-hidden="true">
            <app-empty-registration-illustration [size]="112" />
          </div>
        }
        @case ('search') {
          <div
            class="glass-subtle mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-violet-400/25 text-violet-300 shadow-lg shadow-violet-500/10"
            aria-hidden="true"
          >
            <svg class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z"
              />
            </svg>
          </div>
        }
        @default {
          <div
            class="glass-subtle mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-violet-400/25 text-violet-300 shadow-lg shadow-violet-500/10"
            aria-hidden="true"
          >
            <svg class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7m16 0v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5m16 0h-2.586a1 1 0 0 0-.707.293l-2.414 2.414a1 1 0 0 1-.707.293h-3.172a1 1 0 0 1-.707-.293l-2.414-2.414A1 1 0 0 0 6.586 13H4"
              />
            </svg>
          </div>
        }
      }

      <h3 class="font-display text-lg font-semibold text-white">{{ title() }}</h3>
      @if (description()) {
        <p class="mt-1.5 max-w-md text-sm text-slate-400">{{ description() }}</p>
      }

      @if (actionLabel()) {
        <button type="button" class="btn-gradient mt-5" (click)="action.emit()">
          {{ actionLabel() }}
        </button>
      }

      <ng-content />
    </div>
  `,
})
export class EmptyStateComponent {
  readonly title = input<string>('Nothing here yet');
  readonly description = input<string>('');
  readonly actionLabel = input<string | null>(null);
  readonly icon = input<EmptyStateIcon>('inbox');

  readonly action = output<void>();
}
