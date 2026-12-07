import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Event as EventModel, EventStatus } from '../../core/models';
import { EventService, RegistrationService } from '../../core/services';
import { ApiErrorInfo, extractApiError } from '../../core/utils/api-error';
import {
  ConfirmService,
  EmptyStateComponent,
  ErrorPlugIllustrationComponent,
  LoadingSkeletonComponent,
  StatusBadgeComponent,
  ToastService,
  WaveDividerComponent,
} from '../../shared';

type EventStatusFilter = 'ALL' | EventStatus;

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    StatusBadgeComponent,
    EmptyStateComponent,
    LoadingSkeletonComponent,
    ErrorPlugIllustrationComponent,
    WaveDividerComponent,
  ],
  templateUrl: './events.html',
  styleUrl: './events.css',
})
export class EventsComponent implements OnInit {
  private readonly eventService = inject(EventService);
  private readonly registrationService = inject(RegistrationService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly events = signal<EventModel[]>([]);
  protected readonly activeCounts = signal<Map<number, number>>(new Map());
  protected readonly loading = signal(true);
  protected readonly error = signal<ApiErrorInfo | null>(null);

  protected readonly searchQuery = signal('');
  protected readonly statusFilter = signal<EventStatusFilter>('ALL');
  protected readonly deletingId = signal<number | null>(null);

  protected readonly filteredEvents = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();

    return this.events().filter((event) => {
      if (status !== 'ALL' && event.status !== status) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        event.eventCode.toLowerCase().includes(query) ||
        event.title.toLowerCase().includes(query) ||
        event.eventType.toLowerCase().includes(query)
      );
    });
  });

  protected readonly hasActiveFilters = computed(
    () => this.searchQuery().trim().length > 0 || this.statusFilter() !== 'ALL',
  );

  ngOnInit(): void {
    this.loadEvents();
  }

  protected loadEvents(): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      events: this.eventService.getAll(),
      registrations: this.registrationService.getAll(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ events, registrations }) => {
          const counts = new Map<number, number>();
          for (const reg of registrations) {
            if (reg.status !== 'CANCELLED' && reg.event?.id !== undefined) {
              counts.set(reg.event.id, (counts.get(reg.event.id) ?? 0) + 1);
            }
          }
          this.events.set(events);
          this.activeCounts.set(counts);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.error.set(extractApiError(err, 'Failed to load events.'));
          this.loading.set(false);
        },
      });
  }

  protected onSearchInput(event: globalThis.Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
  }

  protected onStatusFilterChange(event: globalThis.Event): void {
    const value = (event.target as HTMLSelectElement).value as EventStatusFilter;
    this.statusFilter.set(value);
  }

  protected clearFilters(): void {
    this.searchQuery.set('');
    this.statusFilter.set('ALL');
  }

  protected getActiveCount(eventId: number): number {
    return this.activeCounts().get(eventId) ?? 0;
  }

  protected getUtilizationPct(event: EventModel): number {
    if (event.maxCapacity <= 0) {
      return 0;
    }
    const active = this.getActiveCount(event.id);
    return Math.min(100, Math.round((active / event.maxCapacity) * 100));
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

  protected async deleteEvent(event: EventModel): Promise<void> {
    if (this.deletingId() !== null) {
      return;
    }

    const confirmed = await this.confirmService.confirm({
      title: 'Delete event',
      message: `Are you sure you want to delete "${event.title}" (${event.eventCode})? This action cannot be undone.`,
      confirmLabel: 'Delete event',
      cancelLabel: 'Cancel',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    this.deletingId.set(event.id);
    this.eventService
      .delete(event.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deletingId.set(null);
          this.toastService.success(`Event "${event.title}" deleted.`);
          this.loadEvents();
        },
        error: (err: unknown) => {
          this.deletingId.set(null);
          const errInfo = extractApiError(err, 'Failed to delete event.');
          this.toastService.error(errInfo.message);
        },
      });
  }
}
