import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-registration-illustration',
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
        <linearGradient id="ticketGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
        <linearGradient id="ticketFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.22" />
        </linearGradient>
      </defs>

      <circle cx="70" cy="70" r="48" fill="#3b82f6" fill-opacity="0.1" />

      <circle class="twinkle" cx="24" cy="36" r="2.2" fill="#38bdf8" />
      <circle class="twinkle-delay" cx="116" cy="38" r="2.2" fill="#c084fc" />
      <circle class="twinkle" cx="108" cy="108" r="1.8" fill="#a855f7" />

      <g class="float-tilt">
        <path
          d="M26 46h88a6 6 0 0 1 6 6v10a8 8 0 0 0 0 16v10a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6V78a8 8 0 0 0 0-16V52a6 6 0 0 1 6-6Z"
          fill="url(#ticketFill)"
          stroke="url(#ticketGrad)"
          stroke-width="1.8"
        />

        <!-- Perforation -->
        <line
          x1="88"
          y1="50"
          x2="88"
          y2="90"
          stroke="url(#ticketGrad)"
          stroke-opacity="0.65"
          stroke-dasharray="4 4"
          stroke-width="1.5"
        />

        <!-- Stub details -->
        <rect x="34" y="60" width="40" height="6" rx="3" fill="#c084fc" fill-opacity="0.8" />
        <rect x="34" y="72" width="28" height="5" rx="2.5" fill="#38bdf8" fill-opacity="0.65" />

        <!-- Right stub star/badge -->
        <circle cx="104" cy="70" r="8" fill="#0f172a" fill-opacity="0.7" stroke="#38bdf8" stroke-width="1.5" />
        <path d="m100.5 70 2.4 2.4 4.6-4.8" stroke="#c084fc" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </svg>
  `,
  styles: `
    @keyframes floatTilt {
      0%, 100% {
        transform: translateY(0px) rotate(-3deg);
      }
      50% {
        transform: translateY(-6px) rotate(-1deg);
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

    .float-tilt {
      transform-origin: 70px 70px;
      animation: floatTilt 4.5s ease-in-out infinite;
    }

    .twinkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3s ease-in-out infinite;
    }

    .twinkle-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.6s ease-in-out infinite -1.3s;
    }

    @media (prefers-reduced-motion: reduce) {
      .float-tilt,
      .twinkle,
      .twinkle-delay {
        animation: none !important;
      }
    }
  `,
})
export class EmptyRegistrationIllustrationComponent {
  readonly size = input<number>(112);
}
