import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardSummary, DashboardTotals, EventStatus, UpcomingEventSummary } from '../../core/models';
import { DashboardService } from '../../core/services';
import { ApiErrorInfo, extractApiError } from '../../core/utils/api-error';
import {
  DashboardHeroIllustrationComponent,
  ErrorPlugIllustrationComponent,
  WaveDividerComponent,
} from '../../shared';

interface StatCardItem {
  key: keyof DashboardTotals;
  label: string;
  caption: string;
  gradientClass: string;
  iconPaths: string[];
}

interface EventBarItem {
  id: number;
  eventCode: string;
  title: string;
  activeRegistrations: number;
  maxCapacity: number;
  utilizationPct: number;
  capacityBarHeightPct: number;
  activeBarHeightPct: number;
}

const ZERO_TOTALS: DashboardTotals = {
  venues: 0,
  events: 0,
  speakers: 0,
  sessions: 0,
  registrations: 0,
};

const DONUT_RADIUS = 74;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    DashboardHeroIllustrationComponent,
    ErrorPlugIllustrationComponent,
    WaveDividerComponent,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly destroyRef = inject(DestroyRef);

  private countUpFrameId: number | null = null;
  private chartAnimFrameId: number | null = null;

  protected readonly loading = signal(true);
  protected readonly error = signal<ApiErrorInfo | null>(null);
  protected readonly summary = signal<DashboardSummary | null>(null);
  protected readonly animatedTotals = signal<DashboardTotals>({ ...ZERO_TOTALS });
  protected readonly animatedActiveCount = signal(0);
  protected readonly chartsAnimated = signal(false);
  protected readonly hoveredSegment = signal<'active' | 'cancelled' | null>(null);
  protected readonly hoveredBarId = signal<number | null>(null);

  protected readonly donutRadius = DONUT_RADIUS;
  protected readonly donutCircumference = DONUT_CIRCUMFERENCE;

  protected readonly statCards: readonly StatCardItem[] = [
    {
      key: 'venues',
      label: 'Venues',
      caption: 'Managed spaces',
      gradientClass: 'from-violet-500 to-purple-600',
      iconPaths: [
        'M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z',
        'M12 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
      ],
    },
    {
      key: 'events',
      label: 'Events',
      caption: 'Total operations',
      gradientClass: 'from-indigo-500 to-blue-600',
      iconPaths: [
        'M8 2v3m8-3v3M3 9h18',
        'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
      ],
    },
    {
      key: 'speakers',
      label: 'Speakers',
      caption: 'Featured talent',
      gradientClass: 'from-blue-500 to-cyan-500',
      iconPaths: [
        'M12 14a4 4 0 0 0 4-4V6a4 4 0 1 0-8 0v4a4 4 0 0 0 4 4Z',
        'M19 10a7 7 0 0 1-14 0m7 7v4m-4 0h8',
      ],
    },
    {
      key: 'sessions',
      label: 'Sessions',
      caption: 'Scheduled tracks',
      gradientClass: 'from-purple-500 to-pink-500',
      iconPaths: ['M12 6v6l4 2', 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z'],
    },
    {
      key: 'registrations',
      label: 'Registrations',
      caption: 'Issued tickets',
      gradientClass: 'from-cyan-500 to-emerald-500',
      iconPaths: [
        'M15 5v2m0 4v2m0 4v2',
        'M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 1 2-2Z',
      ],
    },
  ];

  protected readonly registrationStats = computed(() => {
    const data = this.summary();
    const active = data?.activeRegistrations ?? 0;
    const cancelled = data?.cancelledRegistrations ?? 0;
    const total = active + cancelled;

    const activePct = total > 0 ? (active / total) * 100 : 0;
    const cancelledPct = total > 0 ? (cancelled / total) * 100 : 0;
    const activeArc = total > 0 ? (active / total) * DONUT_CIRCUMFERENCE : 0;
    const cancelledArc = total > 0 ? (cancelled / total) * DONUT_CIRCUMFERENCE : 0;

    return {
      active,
      cancelled,
      total,
      activePct,
      cancelledPct,
      activeArc,
      cancelledArc,
      cancelledOffset: -activeArc,
    };
  });

  protected readonly tooltipInfo = computed(() => {
    const segment = this.hoveredSegment();
    if (!segment) {
      return null;
    }
    const stats = this.registrationStats();
    if (segment === 'active') {
      return {
        label: 'Active Registrations',
        count: stats.active,
        percentage: stats.activePct,
        dotClass: 'bg-violet-400',
      };
    }
    return {
      label: 'Cancelled Registrations',
      count: stats.cancelled,
      percentage: stats.cancelledPct,
      dotClass: 'bg-rose-400',
    };
  });

  protected readonly upcomingEventBars = computed<EventBarItem[]>(() => {
    const events = this.summary()?.upcomingEvents ?? [];
    if (events.length === 0) {
      return [];
    }
    const maxCap = Math.max(...events.map((e) => Math.max(e.maxCapacity, e.activeRegistrations, 1)));

    return events.map((event) => {
      const utilizationPct = this.getUtilizationPct(event);
      const capacityBarHeightPct = Math.max(8, Math.round((event.maxCapacity / maxCap) * 100));
      const activeBarHeightPct =
        event.activeRegistrations > 0
          ? Math.max(4, Math.round((event.activeRegistrations / maxCap) * 100))
          : 0;

      return {
        id: event.id,
        eventCode: event.eventCode,
        title: event.title,
        activeRegistrations: event.activeRegistrations,
        maxCapacity: event.maxCapacity,
        utilizationPct,
        capacityBarHeightPct,
        activeBarHeightPct,
      };
    });
  });

  protected readonly hoveredBar = computed(() => {
    const id = this.hoveredBarId();
    if (id === null) {
      return null;
    }
    return this.upcomingEventBars().find((b) => b.id === id) ?? null;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.cancelAnimations();
    });
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  protected loadDashboard(): void {
    this.cancelAnimations();
    this.loading.set(true);
    this.error.set(null);
    this.chartsAnimated.set(false);
    this.hoveredSegment.set(null);
    this.hoveredBarId.set(null);

    this.dashboardService
      .getSummary()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.summary.set(data);
          this.loading.set(false);
          this.animateNumbers(data.totals, data.activeRegistrations);
          this.triggerChartAnimation();
        },
        error: (err: unknown) => {
          this.error.set(extractApiError(err, 'Failed to load dashboard summary.'));
          this.loading.set(false);
        },
      });
  }

  protected getStatusBadgeClass(status: EventStatus): string {
    switch (status) {
      case 'DRAFT':
        return 'badge-draft';
      case 'PUBLISHED':
        return 'badge-published';
      case 'ONGOING':
        return 'badge-ongoing';
      case 'COMPLETED':
        return 'badge-completed';
      case 'CANCELLED':
        return 'badge-cancelled';
    }
  }

  protected getUtilizationPct(event: Pick<UpcomingEventSummary, 'activeRegistrations' | 'maxCapacity'>): number {
    if (event.maxCapacity <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((event.activeRegistrations / event.maxCapacity) * 100));
  }

  protected getCapacityBarClass(pct: number): string {
    if (pct >= 90) {
      return 'from-rose-500 to-amber-400';
    }
    if (pct >= 65) {
      return 'from-violet-500 to-cyan-400';
    }
    return 'from-indigo-500 to-blue-400';
  }

  private animateNumbers(targetTotals: DashboardTotals, targetActive: number): void {
    const startTotals = { ...ZERO_TOTALS };
    const durationMs = 650;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);

      this.animatedTotals.set({
        venues: Math.round(startTotals.venues + (targetTotals.venues - startTotals.venues) * eased),
        events: Math.round(startTotals.events + (targetTotals.events - startTotals.events) * eased),
        speakers: Math.round(startTotals.speakers + (targetTotals.speakers - startTotals.speakers) * eased),
        sessions: Math.round(startTotals.sessions + (targetTotals.sessions - startTotals.sessions) * eased),
        registrations: Math.round(
          startTotals.registrations + (targetTotals.registrations - startTotals.registrations) * eased,
        ),
      });
      this.animatedActiveCount.set(Math.round(targetActive * eased));

      if (progress < 1) {
        this.countUpFrameId = requestAnimationFrame(step);
      } else {
        this.countUpFrameId = null;
      }
    };

    this.countUpFrameId = requestAnimationFrame(step);
  }

  private triggerChartAnimation(): void {
    this.chartAnimFrameId = requestAnimationFrame(() => {
      this.chartAnimFrameId = requestAnimationFrame(() => {
        this.chartsAnimated.set(true);
        this.chartAnimFrameId = null;
      });
    });
  }

  private cancelAnimations(): void {
    if (this.countUpFrameId !== null) {
      cancelAnimationFrame(this.countUpFrameId);
      this.countUpFrameId = null;
    }
    if (this.chartAnimFrameId !== null) {
      cancelAnimationFrame(this.chartAnimFrameId);
      this.chartAnimFrameId = null;
    }
  }
}
