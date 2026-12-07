import { Component, input } from '@angular/core';

@Component({
  selector: 'app-error-plug-illustration',
  standalone: true,
  template: `
    <svg
      [style.width.px]="size()"
      [style.height.px]="size()"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="overflow-visible select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="plugGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fb7185" />
          <stop offset="55%" stop-color="#a855f7" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
      </defs>

      <!-- Left plug -->
      <g class="plug-left">
        <path
          d="M8 32h11"
          stroke="#fb7185"
          stroke-width="2.4"
          stroke-linecap="round"
        />
        <rect
          x="18"
          y="24"
          width="10"
          height="16"
          rx="3"
          fill="#fb7185"
          fill-opacity="0.22"
          stroke="#fb7185"
          stroke-width="1.8"
        />
        <line x1="28" y1="28" x2="33" y2="28" stroke="#fda4af" stroke-width="2" stroke-linecap="round" />
        <line x1="28" y1="36" x2="33" y2="36" stroke="#fda4af" stroke-width="2" stroke-linecap="round" />
      </g>

      <!-- Right socket -->
      <g class="plug-right">
        <rect
          x="37"
          y="24"
          width="10"
          height="16"
          rx="3"
          fill="#8b5cf6"
          fill-opacity="0.22"
          stroke="url(#plugGrad)"
          stroke-width="1.8"
        />
        <path
          d="M47 32h9"
          stroke="#38bdf8"
          stroke-width="2.4"
          stroke-linecap="round"
        />
      </g>

      <!-- Disconnect spark -->
      <path
        class="spark"
        d="M32 16l2.5 5M32 43l-2.5 5"
        stroke="#fb7185"
        stroke-width="1.8"
        stroke-linecap="round"
      />
    </svg>
  `,
  styles: `
    @keyframes plugDriftLeft {
      0%, 100% {
        transform: translateX(0px);
      }
      50% {
        transform: translateX(-2.5px);
      }
    }

    @keyframes plugDriftRight {
      0%, 100% {
        transform: translateX(0px);
      }
      50% {
        transform: translateX(2.5px);
      }
    }

    @keyframes sparkFlash {
      0%, 100% {
        opacity: 0.25;
      }
      50% {
        opacity: 1;
      }
    }

    .plug-left {
      animation: plugDriftLeft 2.4s ease-in-out infinite;
    }

    .plug-right {
      animation: plugDriftRight 2.4s ease-in-out infinite;
    }

    .spark {
      animation: sparkFlash 1.8s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .plug-left,
      .plug-right,
      .spark {
        animation: none !important;
      }
    }
  `,
})
export class ErrorPlugIllustrationComponent {
  readonly size = input<number>(48);
}
