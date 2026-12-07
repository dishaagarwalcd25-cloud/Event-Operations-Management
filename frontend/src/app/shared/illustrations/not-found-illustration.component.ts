import { Component, input } from '@angular/core';

@Component({
  selector: 'app-not-found-illustration',
  standalone: true,
  template: `
    <svg
      [style.width.px]="size()"
      [style.height.px]="size() * 0.62"
      viewBox="0 0 260 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="overflow-visible select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nfGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
        <linearGradient id="nfFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.32" />
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.2" />
        </linearGradient>
      </defs>

      <!-- Ambient glow -->
      <ellipse cx="130" cy="84" rx="100" ry="52" fill="#8b5cf6" fill-opacity="0.1" />

      <!-- Twinkling stars -->
      <circle class="twinkle" cx="26" cy="34" r="2.4" fill="#c084fc" />
      <circle class="twinkle-delay" cx="234" cy="32" r="2.6" fill="#38bdf8" />
      <circle class="twinkle" cx="46" cy="134" r="2" fill="#60a5fa" />
      <path
        class="twinkle-delay"
        d="M214 120l2 4.2 4.2 2-4.2 2-2 4.2-2-4.2-4.2-2 4.2-2 2-4.2Z"
        fill="#a855f7"
      />

      <g class="float-gentle">
        <!-- Left "4" -->
        <path
          d="M58 112V48L28 92h40"
          stroke="url(#nfGrad)"
          stroke-width="8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Center "0" as orbiting portal -->
        <ellipse
          cx="130"
          cy="80"
          rx="28"
          ry="34"
          fill="url(#nfFill)"
          stroke="url(#nfGrad)"
          stroke-width="7"
        />
        <ellipse
          class="orbit-spin"
          cx="130"
          cy="80"
          rx="42"
          ry="14"
          stroke="#38bdf8"
          stroke-opacity="0.6"
          stroke-width="1.8"
          stroke-dasharray="5 5"
        />
        <circle cx="130" cy="80" r="6" fill="#38bdf8" fill-opacity="0.85" />

        <!-- Right "4" -->
        <path
          d="M222 112V48l-30 44h40"
          stroke="url(#nfGrad)"
          stroke-width="8"
          stroke-linecap="round"
          stroke-linejoin="round"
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
        transform: translateY(-7px);
      }
    }

    @keyframes orbitSpin {
      0% {
        transform: rotate(-18deg);
      }
      50% {
        transform: rotate(-12deg);
      }
      100% {
        transform: rotate(-18deg);
      }
    }

    @keyframes twinkle {
      0%, 100% {
        opacity: 0.35;
        transform: scale(0.9);
      }
      50% {
        opacity: 1;
        transform: scale(1.25);
      }
    }

    .float-gentle {
      animation: floatGentle 4.8s ease-in-out infinite;
    }

    .orbit-spin {
      transform-origin: 130px 80px;
      animation: orbitSpin 5s ease-in-out infinite;
    }

    .twinkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.1s ease-in-out infinite;
    }

    .twinkle-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.7s ease-in-out infinite -1.4s;
    }

    @media (prefers-reduced-motion: reduce) {
      .float-gentle,
      .orbit-spin,
      .twinkle,
      .twinkle-delay {
        animation: none !important;
      }
    }
  `,
})
export class NotFoundIllustrationComponent {
  readonly size = input<number>(240);
}
