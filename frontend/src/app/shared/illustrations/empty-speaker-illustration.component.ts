import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-speaker-illustration',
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
        <linearGradient id="speakerGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c084fc" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
        <linearGradient id="speakerFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.2" />
        </linearGradient>
      </defs>

      <circle cx="70" cy="68" r="48" fill="#8b5cf6" fill-opacity="0.1" />

      <circle class="twinkle" cx="24" cy="40" r="2.2" fill="#38bdf8" />
      <circle class="twinkle-delay" cx="116" cy="36" r="2.2" fill="#c084fc" />
      <circle class="twinkle" cx="114" cy="96" r="1.8" fill="#60a5fa" />

      <g class="float-gentle">
        <!-- Sound wave arcs -->
        <path
          class="pulse-wave"
          d="M34 46a34 34 0 0 0 0 32"
          stroke="#c084fc"
          stroke-opacity="0.55"
          stroke-width="1.6"
          stroke-linecap="round"
        />
        <path
          class="pulse-wave"
          d="M106 46a34 34 0 0 1 0 32"
          stroke="#38bdf8"
          stroke-opacity="0.55"
          stroke-width="1.6"
          stroke-linecap="round"
        />

        <!-- Mic capsule -->
        <rect
          x="52"
          y="28"
          width="36"
          height="54"
          rx="18"
          fill="url(#speakerFill)"
          stroke="url(#speakerGrad)"
          stroke-width="1.8"
        />
        <line x1="60" y1="44" x2="80" y2="44" stroke="#c084fc" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round" />
        <line x1="58" y1="53" x2="82" y2="53" stroke="#8b5cf6" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round" />
        <line x1="60" y1="62" x2="80" y2="62" stroke="#38bdf8" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round" />

        <!-- Stand cradle -->
        <path
          d="M42 63c0 15.5 12.5 28 28 28s28-12.5 28-28"
          stroke="url(#speakerGrad)"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <line x1="70" y1="91" x2="70" y2="110" stroke="url(#speakerGrad)" stroke-width="2" stroke-linecap="round" />
        <line x1="52" y1="110" x2="88" y2="110" stroke="url(#speakerGrad)" stroke-width="2.2" stroke-linecap="round" />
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

    @keyframes pulseWave {
      0%, 100% {
        opacity: 0.35;
      }
      50% {
        opacity: 0.9;
      }
    }

    .float-gentle {
      animation: floatGentle 4.2s ease-in-out infinite;
    }

    .pulse-wave {
      animation: pulseWave 2.8s ease-in-out infinite;
    }

    .twinkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3s ease-in-out infinite;
    }

    .twinkle-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: twinkle 3.6s ease-in-out infinite -1.4s;
    }

    @media (prefers-reduced-motion: reduce) {
      .float-gentle,
      .pulse-wave,
      .twinkle,
      .twinkle-delay {
        animation: none !important;
      }
    }
  `,
})
export class EmptySpeakerIllustrationComponent {
  readonly size = input<number>(112);
}
