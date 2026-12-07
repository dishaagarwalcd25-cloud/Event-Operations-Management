import { Component } from '@angular/core';

@Component({
  selector: 'app-wave-divider',
  standalone: true,
  template: `
    <div class="relative w-full overflow-hidden py-0.5 select-none" aria-hidden="true">
      <svg
        class="h-4 w-full"
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="waveGradPrimary" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0" />
            <stop offset="28%" stop-color="#c084fc" stop-opacity="0.7" />
            <stop offset="55%" stop-color="#6366f1" stop-opacity="0.8" />
            <stop offset="78%" stop-color="#38bdf8" stop-opacity="0.7" />
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="waveGradSecondary" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#3b82f6" stop-opacity="0" />
            <stop offset="40%" stop-color="#38bdf8" stop-opacity="0.4" />
            <stop offset="70%" stop-color="#a855f7" stop-opacity="0.4" />
            <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0" />
          </linearGradient>
        </defs>

        <path
          class="wave-primary"
          d="M0 12 C 150 2, 300 22, 450 12 C 600 2, 750 22, 900 12 C 1050 2, 1125 18, 1200 12"
          stroke="url(#waveGradPrimary)"
          stroke-width="1.6"
          stroke-linecap="round"
        />
        <path
          class="wave-secondary"
          d="M0 14 C 150 22, 300 4, 450 14 C 600 22, 750 4, 900 14 C 1050 22, 1125 6, 1200 14"
          stroke="url(#waveGradSecondary)"
          stroke-width="1.2"
          stroke-linecap="round"
        />
      </svg>
    </div>
  `,
  styles: `
    @keyframes wavePulse {
      0%, 100% {
        transform: translateY(0px);
        opacity: 0.78;
      }
      50% {
        transform: translateY(-1.5px);
        opacity: 1;
      }
    }

    @keyframes wavePulseAlt {
      0%, 100% {
        transform: translateY(0px);
        opacity: 0.5;
      }
      50% {
        transform: translateY(1.5px);
        opacity: 0.85;
      }
    }

    .wave-primary {
      animation: wavePulse 5s ease-in-out infinite;
    }

    .wave-secondary {
      animation: wavePulseAlt 5s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .wave-primary,
      .wave-secondary {
        animation: none !important;
      }
    }
  `,
})
export class WaveDividerComponent {}
