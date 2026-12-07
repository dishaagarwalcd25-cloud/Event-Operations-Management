import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Event as EventModel, EventPayload, Registration, Session } from '../../core/models';
import { EventService, RegistrationService, SessionService } from '../../core/services';
import { ApiErrorInfo, extractApiError } from '../../core/utils/api-error';
import {
  ConfirmService,
  ErrorPlugIllustrationComponent,
  LoadingSkeletonComponent,
  StatusBadgeComponent,
  ToastService,
} from '../../shared';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    StatusBadgeComponent,
    LoadingSkeletonComponent,
    ErrorPlugIllustrationComponent,
  ],
  templateUrl: './event-detail.html',
  styleUrl: './event-detail.css',
})
export class EventDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly eventService = inject(EventService);
  private readonly sessionService = inject(SessionService);
  private readonly registrationService = inject(RegistrationService);
  private readonly confirmService = inject(ConfirmService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly eventId = signal<number | null>(null);
  protected readonly event = signal<EventModel | null>(null);
  protected readonly sessions = signal<Session[]>([]);
  protected readonly registrations = signal<Registration[]>([]);

  protected readonly loading = signal(true);
  protected readonly error = signal<ApiErrorInfo | null>(null);
  protected readonly cancelling = signal(false);

  protected readonly activeRegistrationsCount = computed(
    () => this.registrations().filter((reg) => reg.status !== 'CANCELLED').length,
  );

  protected readonly cancelledRegistrationsCount = computed(
    () => this.registrations().filter((reg) => reg.status === 'CANCELLED').length,
  );

  protected readonly utilizationPct = computed(() => {
    const evt = this.event();
    if (!evt || evt.maxCapacity <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((this.activeRegistrationsCount() / evt.maxCapacity) * 100));
  });

  protected readonly capacityBarClass = computed(() => {
    const pct = this.utilizationPct();
    if (pct >= 90) {
      return 'from-rose-500 to-amber-400';
    }
    if (pct >= 65) {
      return 'from-violet-500 to-cyan-400';
    }
    return 'from-indigo-500 to-blue-400';
  });

  protected readonly recentRegistrations = computed(() =>
    [...this.registrations()]
      .sort((a, b) => b.registrationDate.localeCompare(a.registrationDate) || b.id - a.id)
      .slice(0, 5),
  );

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const idParam = params.get('id');
      const parsed = Number(idParam);
      if (!idParam || !Number.isInteger(parsed) || parsed <= 0) {
        this.eventId.set(null);
        this.error.set({ message: 'Invalid event ID.', details: [] });
        this.loading.set(false);
        return;
      }

      this.eventId.set(parsed);
      this.loadEventDetails(parsed);
    });
  }

  protected loadEventDetails(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      event: this.eventService.getById(id),
      sessions: this.sessionService.getAll(id),
      registrations: this.registrationService.getAll(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ event, sessions, registrations }) => {
          this.event.set(event);
          this.sessions.set([...sessions].sort((a, b) => a.startTime.localeCompare(b.startTime)));
          this.registrations.set(registrations);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.error.set(extractApiError(err, 'Failed to load event details.'));
          this.loading.set(false);
        },
      });
  }

  protected retryLoad(): void {
    const id = this.eventId();
    if (id !== null) {
      this.loadEventDetails(id);
    }
  }

  protected async cancelEvent(): Promise<void> {
    const current = this.event();
    if (!current || current.status === 'CANCELLED' || this.cancelling()) {
      return;
    }

    const confirmed = await this.confirmService.confirm({
      title: 'Cancel event',
      message: `Are you sure you want to mark "${current.title}" (${current.eventCode}) as CANCELLED?`,
      confirmLabel: 'Cancel event',
      cancelLabel: 'Keep active',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    const payload: EventPayload = {
      eventCode: current.eventCode,
      title: current.title,
      eventType: current.eventType,
      description: current.description ?? null,
      startDate: current.startDate,
      endDate: current.endDate,
      maxCapacity: current.maxCapacity,
      status: 'CANCELLED',
    };

    this.cancelling.set(true);
    this.eventService
      .update(current.id, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.event.set(updated);
          this.cancelling.set(false);
          this.toastService.success(`Event "${updated.title}" has been cancelled.`);
        },
        error: (err: unknown) => {
          this.cancelling.set(false);
          const errInfo = extractApiError(err, 'Failed to cancel event.');
          this.toastService.error(errInfo.message);
        },
      });
  }
}
