import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotFoundIllustrationComponent, WaveDividerComponent } from '../../shared';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, NotFoundIllustrationComponent, WaveDividerComponent],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="flex flex-col gap-2">
        <h2 class="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          <span class="text-gradient">Page Not Found</span>
        </h2>
        <p class="text-sm text-slate-400">
          The route you requested does not match an active EventFlow module.
        </p>
      </div>

      <app-wave-divider />

      <section class="glass hover-glow animate-slide-up flex flex-col items-center justify-center px-6 py-14 text-center">
        <app-not-found-illustration [size]="240" />

        <h3 class="font-display mt-4 text-2xl font-bold text-white">
          Signal lost in space
        </h3>
        <p class="mt-2 max-w-md text-sm text-slate-400">
          This page doesn’t exist or may have been moved. Head back to the Dashboard to continue managing your events.
        </p>

        <a routerLink="/dashboard" class="btn-gradient mt-6">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          <span>Back to dashboard</span>
        </a>
      </section>
    </div>
  `,
})
export class NotFoundComponent {}
