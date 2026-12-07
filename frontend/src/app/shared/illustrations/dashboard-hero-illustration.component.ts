import { Component, input } from '@angular/core';

@Component({
  selector: 'app-dashboard-hero-illustration',
  standalone: true,
  template: `
    <svg
      [style.height.px]="size()"
      [style.width.px]="size() * 2.1"
      viewBox="0 0 260 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="overflow-visible select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="heroPurpleBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
        <linearGradient id="heroVioletCard" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.25" />
        </linearGradient>
        <linearGradient id="heroBlueAccent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#818cf8" />
          <stop offset="100%" stop-color="#3b82f6" />
        </linearGradient>
      </defs>

      <!-- Subtle orbit arc -->
      <ellipse
        cx="130"
        cy="66"
        rx="108"
        ry="36"
        stroke="url(#heroPurpleBlue)"
        stroke-opacity="0.22"
        stroke-width="1.2"
        stroke-dasharray="4 5"
      />

      <!-- Twinkling stars -->
      <circle class="twinkle-a" cx="26" cy="24" r="2.2" fill="#c084fc" />
      <circle class="twinkle-b" cx="122" cy="14" r="2" fill="#38bdf8" />
      <circle class="twinkle-c" cx="236" cy="28" r="2.5" fill="#a855f7" />
      <circle class="twinkle-b" cx="204" cy="106" r="1.8" fill="#60a5fa" />
      <path
        class="twinkle-a"
        d="M84 98l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6 1.6-3.6Z"
        fill="#38bdf8"
        fill-opacity="0.85"
      />

      <!-- Floating Calendar (left) -->
      <g class="float-slow">
        <rect
          x="20"
          y="34"
          width="54"
          height="50"
          rx="10"
          fill="url(#heroVioletCard)"
          stroke="url(#heroPurpleBlue)"
          stroke-width="1.5"
        />
        <path d="M20 50h54" stroke="#a855f7" stroke-opacity="0.45" stroke-width="1.2" />
        <rect x="31" y="28" width="5" height="10" rx="2.5" fill="#c084fc" />
        <rect x="58" y="28" width="5" height="10" rx="2.5" fill="#38bdf8" />
        <circle cx="34" cy="61" r="2.5" fill="#c084fc" />
        <circle cx="47" cy="61" r="2.5" fill="#8b5cf6" />
        <circle cx="60" cy="61" r="2.5" fill="#38bdf8" />
        <rect x="31" y="70" width="18" height="4" rx="2" fill="#38bdf8" fill-opacity="0.75" />
      </g>

      <!-- Floating Ticket (center-left) -->
      <g class="float-mid rotate-gentle">
        <path
          d="M84 26h56a5 5 0 0 1 5 5v8a5 5 0 0 0 0 10v8a5 5 0 0 1-5 5H84a5 5 0 0 1-5-5v-8a5 5 0 0 0 0-10v-8a5 5 0 0 1 5-5Z"
          fill="url(#heroVioletCard)"
          stroke="url(#heroBlueAccent)"
          stroke-width="1.5"
        />
        <line
          x1="124"
          y1="29"
          x2="124"
          y2="59"
          stroke="#60a5fa"
          stroke-opacity="0.55"
          stroke-dasharray="3 3"
          stroke-width="1.2"
        />
        <rect x="89" y="36" width="26" height="4.5" rx="2.2" fill="#c084fc" />
        <rect x="89" y="45" width="18" height="3.5" rx="1.75" fill="#94a3b8" fill-opacity="0.75" />
        <circle cx="135" cy="44" r="3.5" fill="#38bdf8" fill-opacity="0.85" />
      </g>

      <!-- Floating Location Pin (center-right) -->
      <g class="float-fast">
        <ellipse cx="168" cy="96" rx="14" ry="4" fill="#3b82f6" fill-opacity="0.25" />
        <path
          d="M168 38c-10.5 0-19 8.4-19 18.8 0 13.6 19 32.2 19 32.2s19-18.6 19-32.2C187 46.4 178.5 38 168 38Z"
          fill="url(#heroVioletCard)"
          stroke="url(#heroPurpleBlue)"
          stroke-width="1.6"
        />
        <circle cx="168" cy="56.5" r="6.5" stroke="#38bdf8" stroke-width="1.8" fill="#0f172a" fill-opacity="0.7" />
        <circle cx="168" cy="56.5" r="2.2" fill="#c084fc" />
      </g>

      <!-- Floating Microphone (right) -->
      <g class="float-mid">
        <rect
          x="206"
          y="34"
          width="24"
          height="36"
          rx="12"
          fill="url(#heroVioletCard)"
          stroke="url(#heroPurpleBlue)"
          stroke-width="1.5"
        />
        <line x1="211" y1="45" x2="225" y2="45" stroke="#c084fc" stroke-opacity="0.6" stroke-width="1.2" />
        <line x1="211" y1="52" x2="225" y2="52" stroke="#38bdf8" stroke-opacity="0.6" stroke-width="1.2" />
        <path
          d="M199 56c0 10.5 8.5 19 19 19s19-8.5 19-19"
          stroke="url(#heroBlueAccent)"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <line x1="218" y1="75" x2="218" y2="89" stroke="#8b5cf6" stroke-width="1.6" stroke-linecap="round" />
        <line x1="208" y1="89" x2="228" y2="89" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
      </g>
    </svg>
  `,
  styles: `
    @keyframes floatSlow {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-6px);
      }
    }

    @keyframes floatMid {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-8px);
      }
    }

    @keyframes floatFast {
      0%, 100% {
        transform: translateY(2px);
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

    .float-slow {
      animation: floatSlow 5.2s ease-in-out infinite;
    }

    .float-mid {
      animation: floatMid 4.2s ease-in-out infinite;
      animation-delay: -1.1s;
    }

    .float-fast {
      animation: floatFast 3.6s ease-in-out infinite;
      animation-delay: -2s;
    }

    .twinkle-a {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.2s ease-in-out infinite;
    }

    .twinkle-b {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 2.7s ease-in-out infinite -0.9s;
    }

    .twinkle-c {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.8s ease-in-out infinite -1.7s;
    }

    @media (prefers-reduced-motion: reduce) {
      .float-slow,
      .float-mid,
      .float-fast,
      .twinkle-a,
      .twinkle-b,
      .twinkle-c {
        animation: none !important;
      }
    }
  `,
})
export class DashboardHeroIllustrationComponent {
  readonly size = input<number>(104);
}
