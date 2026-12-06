import { Component, computed, input } from '@angular/core';

interface BadgePalette {
  pillClass: string;
  dotClass: string;
}

const STATUS_PALETTES: Record<string, BadgePalette> = {
  AVAILABLE: {
    pillClass: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    dotClass: 'bg-emerald-400',
  },
  CONFIRMED: {
    pillClass: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    dotClass: 'bg-emerald-400',
  },
  MAINTENANCE: {
    pillClass: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
    dotClass: 'bg-amber-400',
  },
  DRAFT: {
    pillClass: 'border-slate-400/35 bg-slate-500/20 text-slate-300',
    dotClass: 'bg-slate-400',
  },
  PUBLISHED: {
    pillClass: 'border-blue-400/35 bg-blue-500/15 text-blue-300',
    dotClass: 'bg-blue-400',
  },
  CHECKED_IN: {
    pillClass: 'border-blue-400/35 bg-blue-500/15 text-blue-300',
    dotClass: 'bg-blue-400',
  },
  ONGOING: {
    pillClass: 'border-violet-400/35 bg-violet-500/15 text-violet-300',
    dotClass: 'bg-violet-400',
  },
  COMPLETED: {
    pillClass: 'border-teal-400/35 bg-teal-500/15 text-teal-300',
    dotClass: 'bg-teal-400',
  },
  CANCELLED: {
    pillClass: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
    dotClass: 'bg-rose-400',
  },
};

const FALLBACK_PALETTE: BadgePalette = {
  pillClass: 'border-slate-400/30 bg-slate-500/15 text-slate-300',
  dotClass: 'bg-slate-400',
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide whitespace-nowrap {{
        palette().pillClass
      }}"
    >
      <span class="h-1.5 w-1.5 rounded-full {{ palette().dotClass }}" aria-hidden="true"></span>
      <span>{{ text() }}</span>
    </span>
  `,
})
export class StatusBadgeComponent {
  readonly text = input.required<string>();

  protected readonly palette = computed(() => {
    const key = this.text().trim().toUpperCase();
    return STATUS_PALETTES[key] ?? FALLBACK_PALETTE;
  });
}
