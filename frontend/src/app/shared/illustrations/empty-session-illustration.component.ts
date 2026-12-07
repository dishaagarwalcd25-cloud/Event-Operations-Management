import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-session-illustration',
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
        <linearGradient id="sessionGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
        <linearGradient id="sessionFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.2" />
        </linearGradient>
      </defs>

      <circle cx="70" cy="70" r="50" fill="#6366f1" fill-opacity="0.1" />

      <circle class="twinkle" cx="22" cy="34" r="2.2" fill="#c084fc" />
      <circle class="twinkle-delay" cx="118" cy="30" r="2.2" fill="#38bdf8" />

      <g class="float-gentle">
        <!-- Timetable backdrop card -->
        <rect
          x="24"
          y="34"
          width="74"
          height="66"
          rx="10"
          fill="url(#sessionFill)"
          stroke="url(#sessionGrad)"
          stroke-width="1.6"
        />
        <rect x="34" y="46" width="46" height="8" rx="3" fill="#c084fc" fill-opacity="0.45" />
        <rect x="34" y="61" width="38" height="8" rx="3" fill="#38bdf8" fill-opacity="0.45" />
        <rect x="34" y="76" width="30" height="8" rx="3" fill="#818cf8" fill-opacity="0.45" />

        <!-- Overlapping clock -->
        <circle
          cx="94"
          cy="86"
          r="24"
          fill="#0b1124"
          fill-opacity="0.92"
          stroke="url(#sessionGrad)"
          stroke-width="1.8"
        />
        <circle cx="94" cy="86" r="2.6" fill="#38bdf8" />
        <!-- Minute hand with gentle rotation -->
        <line
          class="clock-hand"
          x1="94"
          y1="86"
          x2="94"
          y2="71"
          stroke="#c084fc"
          stroke-width="2"
          stroke-linecap="round"
        />
        <!-- Hour hand -->
        <line
          x1="94"
          y1="86"
          x2="104"
          y2="90"
          stroke="#38bdf8"
          stroke-width="2"
          stroke-linecap="round"
        />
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

    @keyframes clockSweep {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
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
      animation: floatGentle 4.6s ease-in-out infinite;
    }

    .clock-hand {
      transform-origin: 94px 86px;
      animation: clockSweep 14s linear infinite;
    }

    .twinkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3s ease-in-out infinite;
    }

    .twinkle-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.6s ease-in-out infinite -1.5s;
    }

    @media (prefers-reduced-motion: reduce) {
      .float-gentle,
      .clock-hand,
      .twinkle,
      .twinkle-delay {
        animation: none !important;
      }
    }
  `,
})
export class EmptySessionIllustrationComponent {
  readonly size = input<number>(112);
}
