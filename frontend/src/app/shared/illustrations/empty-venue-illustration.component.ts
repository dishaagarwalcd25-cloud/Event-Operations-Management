import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-venue-illustration',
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
        <linearGradient id="venueGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#3b82f6" />
        </linearGradient>
        <linearGradient id="venueFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.32" />
          <stop offset="100%" stop-color="#1e3a8a" stop-opacity="0.18" />
        </linearGradient>
      </defs>

      <!-- Glow halo -->
      <circle cx="70" cy="72" r="50" fill="#8b5cf6" fill-opacity="0.1" />

      <!-- Twinkling stars -->
      <circle class="twinkle" cx="24" cy="34" r="2.2" fill="#c084fc" />
      <circle class="twinkle-delay" cx="116" cy="30" r="2.4" fill="#38bdf8" />
      <circle class="twinkle" cx="122" cy="84" r="1.8" fill="#a855f7" />

      <g class="float-gentle">
        <!-- Side wings -->
        <rect x="24" y="64" width="22" height="44" rx="4" fill="url(#venueFill)" stroke="url(#venueGrad)" stroke-width="1.5" />
        <rect x="94" y="64" width="22" height="44" rx="4" fill="url(#venueFill)" stroke="url(#venueGrad)" stroke-width="1.5" />

        <!-- Main building -->
        <rect x="44" y="42" width="52" height="66" rx="6" fill="url(#venueFill)" stroke="url(#venueGrad)" stroke-width="1.7" />
        <path d="M40 42h60l-6-10H46l-6 10Z" fill="#312e81" fill-opacity="0.65" stroke="url(#venueGrad)" stroke-width="1.5" stroke-linejoin="round" />

        <!-- Windows -->
        <rect x="53" y="52" width="9" height="9" rx="2" fill="#c084fc" fill-opacity="0.65" />
        <rect x="65.5" y="52" width="9" height="9" rx="2" fill="#38bdf8" fill-opacity="0.65" />
        <rect x="78" y="52" width="9" height="9" rx="2" fill="#8b5cf6" fill-opacity="0.65" />

        <rect x="53" y="67" width="9" height="9" rx="2" fill="#38bdf8" fill-opacity="0.55" />
        <rect x="65.5" y="67" width="9" height="9" rx="2" fill="#c084fc" fill-opacity="0.65" />
        <rect x="78" y="67" width="9" height="9" rx="2" fill="#3b82f6" fill-opacity="0.55" />

        <!-- Arched entrance -->
        <path
          d="M61 108V91a9 9 0 0 1 18 0v17H61Z"
          fill="#0f172a"
          fill-opacity="0.8"
          stroke="#38bdf8"
          stroke-width="1.5"
        />

        <!-- Wing windows -->
        <rect x="31" y="74" width="8" height="6" rx="1.5" fill="#818cf8" fill-opacity="0.55" />
        <rect x="31" y="86" width="8" height="6" rx="1.5" fill="#818cf8" fill-opacity="0.4" />
        <rect x="101" y="74" width="8" height="6" rx="1.5" fill="#38bdf8" fill-opacity="0.55" />
        <rect x="101" y="86" width="8" height="6" rx="1.5" fill="#38bdf8" fill-opacity="0.4" />

        <!-- Ground line -->
        <line x1="18" y1="108" x2="122" y2="108" stroke="url(#venueGrad)" stroke-width="1.8" stroke-linecap="round" />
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
      animation: floatGentle 4.5s ease-in-out infinite;
    }

    .twinkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3s ease-in-out infinite;
    }

    .twinkle-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.4s ease-in-out infinite -1.2s;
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
export class EmptyVenueIllustrationComponent {
  readonly size = input<number>(112);
}
