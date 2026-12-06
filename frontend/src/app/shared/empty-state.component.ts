import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="glass animate-fade-in flex flex-col items-center justify-center px-6 py-12 text-center">
      <div
        class="glass-subtle mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-violet-400/25 text-violet-300 shadow-lg shadow-violet-500/10"
        aria-hidden="true"
      >
        @switch (icon()) {
          @case ('venue') {
            <svg class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z"
              />
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            </svg>
          }
          @case ('search') {
            <svg class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z"
              />
            </svg>
          }
          @case ('calendar') {
            <svg class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M8 2v3m8-3v3M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
              />
            </svg>
          }
          @default {
            <svg class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7m16 0v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5m16 0h-2.586a1 1 0 0 0-.707.293l-2.414 2.414a1 1 0 0 1-.707.293h-3.172a1 1 0 0 1-.707-.293l-2.414-2.414A1 1 0 0 0 6.586 13H4"
              />
            </svg>
          }
        }
      </div>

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
  readonly icon = input<'venue' | 'search' | 'calendar' | 'inbox'>('inbox');

  readonly action = output<void>();
}
