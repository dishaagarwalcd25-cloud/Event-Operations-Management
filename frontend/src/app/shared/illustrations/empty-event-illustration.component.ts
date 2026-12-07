import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-event-illustration',
  standalone: true,
  template: `
    <svg
      [style.width.px]="size()"
      [style.height.px]="size()"
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="overflow-visible select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="eventGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
        <linearGradient id="eventFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.2" />
        </linearGradient>
      </defs>

      <circle cx="70" cy="72" r="48" fill="#8b5cf6" fill-opacity="0.1" />

      <circle class="twinkle" cx="22" cy="40" r="2.2" fill="#c084fc" />
      <circle class="twinkle-delay" cx="118" cy="36" r="2.4" fill="#38bdf8" />
      <path
        class="twinkle"
        d="M114 96l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z"
        fill="#a855f7"
      />

      <g class="float-gentle">
        <rect
          x="28"
          y="36"
          width="84"
          height="74"
          rx="12"
          fill="url(#eventFill)"
          stroke="url(#eventGrad)"
          stroke-width="1.8"
        />
        <line x1="28" y1="58" x2="112" y2="58" stroke="url(#eventGrad)" stroke-opacity="0.6" stroke-width="1.4" />

        <!-- Binding rings -->
        <rect x="46" y="26" width="7" height="16" rx="3.5" fill="#c084fc" />
        <rect x="87" y="26" width="7" height="16" rx="3.5" fill="#38bdf8" />

        <!-- Calendar grid dots -->
        <circle cx="48" cy="72" r="4" fill="#c084fc" fill-opacity="0.7" />
        <circle cx="70" cy="72" r="4" fill="#8b5cf6" fill-opacity="0.7" />
        <circle cx="92" cy="72" r="4" fill="#38bdf8" fill-opacity="0.85" />
        <circle cx="48" cy="91" r="4" fill="#6366f1" fill-opacity="0.6" />
        <rect x="64" y="87" width="32" height="8" rx="4" fill="url(#eventGrad)" fill-opacity="0.7" />
      </g>
    </svg>
  `,
  styles: `
    @keyframes floatGentle {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-5px);
      }
    }

    @keyframes twinkle {
      0%, 100% {
        opacity: 0.35;
        transform: scale(0.9);
      }
      50% {
        opacity: 1;
        transform: scale(1.2);
      }
    }

    .float-gentle {
      animation: floatGentle 4.4s ease-in-out infinite;
    }

    .twinkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.1s ease-in-out infinite;
    }

    .twinkle-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.7s ease-in-out infinite -1.2s;
    }

    @media (prefers-reduced-motion: reduce) {
      .float-gentle,
      .twinkle,
      .twinkle-delay {
        animation: none !important;
      }
    }
  `,
})
export class EmptyEventIllustrationComponent {
  readonly size = input<number>(112);
}
