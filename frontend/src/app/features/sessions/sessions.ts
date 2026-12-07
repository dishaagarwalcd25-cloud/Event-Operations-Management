import { DatePipe, DecimalPipe, DOCUMENT } from '@angular/common';
import { Component, computed, DestroyRef, HostListener, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Event as EventModel, Session, SessionPayload, Speaker, Venue } from '../../core/models';
import { EventService, SessionService, SpeakerService, VenueService } from '../../core/services';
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

type ViewMode = 'timetable' | 'table';
type SessionFieldName =
  | 'title'
  | 'description'
  | 'eventId'
  | 'venueId'
  | 'speakerId'
  | 'startTime'
  | 'endTime'
  | 'sessionCapacity';

interface TimetableSlot {
  timeKey: string;
  startTime: string;
  sessions: Session[];
}

interface TimetableDayGroup {
  dateKey: string;
  dateObj: string;
  totalCount: number;
  slots: TimetableSlot[];
}

function nonBlankRequiredValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: unknown = control.value;
    if (typeof value === 'string' && value.trim().length === 0) {
      return { required: true };
    }
    return null;
  };
}

function integerValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw: unknown = control.value;
    if (raw === null || raw === undefined || raw === '') {
      return null;
    }
    const num = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      return { integer: true };
    }
    return null;
  };
}

function normalizeDateTimeForInput(iso: string): string {
  if (!iso) {
    return '';
  }
  const trimmed = iso.trim();
  if (trimmed.length >= 19 && trimmed.slice(16, 19) !== ':00') {
    return trimmed.slice(0, 19);
  }
  return trimmed.slice(0, 16);
}

function formatLocalDateTimeSeconds(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length === 16) {
    return `${trimmed}:00`;
  }
  if (trimmed.length >= 19) {
    return trimmed.slice(0, 19);
  }
  return trimmed;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatIcsLocalDateTime(iso: string): string {
  const normalized = formatLocalDateTimeSeconds(iso);
  return normalized.replace(/[-:]/g, '').slice(0, 15);
}

function formatIcsUtcTimestamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
}

function sanitizeIcsFileName(title: string): string {
  const cleaned = title
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '-')
    .replace(/\s+/g, ' ');
  return `${cleaned || 'session'}.ics`;
}

const FIELD_LABELS: Record<SessionFieldName, string> = {
  title: 'Session title',
  description: 'Description',
  eventId: 'Event',
  venueId: 'Venue',
  speakerId: 'Speaker',
  startTime: 'Start time',
  endTime: 'End time',
  sessionCapacity: 'Session capacity',
};

@Component({
  selector: 'app-sessions',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    StatusBadgeComponent,
    EmptyStateComponent,
    LoadingSkeletonComponent,
    ErrorPlugIllustrationComponent,
    WaveDividerComponent,
  ],
  templateUrl: './sessions.html',
  styleUrl: './sessions.css',
})
export class SessionsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly sessionService = inject(SessionService);
  private readonly eventService = inject(EventService);
  private readonly venueService = inject(VenueService);
  private readonly speakerService = inject(SpeakerService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  protected readonly sessions = signal<Session[]>([]);
  protected readonly events = signal<EventModel[]>([]);
  protected readonly venues = signal<Venue[]>([]);
  protected readonly speakers = signal<Speaker[]>([]);

  protected readonly loading = signal(true);
  protected readonly initialLoadFailed = signal(false);
  protected readonly error = signal<ApiErrorInfo | null>(null);

  protected readonly viewMode = signal<ViewMode>('timetable');
  protected readonly selectedEventId = signal<number | null>(null);

  protected readonly sortedSessions = computed(() =>
    [...this.sessions()].sort((a, b) => a.startTime.localeCompare(b.startTime)),
  );

  protected readonly timetableDays = computed<TimetableDayGroup[]>(() => {
    const ordered = this.sortedSessions();
    if (ordered.length === 0) {
      return [];
    }

    const dayMap = new Map<string, Session[]>();
    for (const session of ordered) {
      const dateKey = session.startTime.slice(0, 10);
      const list = dayMap.get(dateKey);
      if (list) {
        list.push(session);
      } else {
        dayMap.set(dateKey, [session]);
      }
    }

    const days: TimetableDayGroup[] = [];
    for (const [dateKey, daySessions] of dayMap.entries()) {
      const slotMap = new Map<string, Session[]>();
      for (const session of daySessions) {
        const timeKey = session.startTime.slice(0, 16);
        const bucket = slotMap.get(timeKey);
        if (bucket) {
          bucket.push(session);
        } else {
          slotMap.set(timeKey, [session]);
        }
      }

      const slots: TimetableSlot[] = [];
      for (const [timeKey, slotSessions] of slotMap.entries()) {
        slots.push({
          timeKey,
          startTime: slotSessions[0].startTime,
          sessions: slotSessions,
        });
      }

      days.push({
        dateKey,
        dateObj: `${dateKey}T00:00:00`,
        totalCount: daySessions.length,
        slots,
      });
    }

    return days;
  });

  // Add / Edit modal state
  protected readonly formModalOpen = signal(false);
  protected readonly editingSession = signal<Session | null>(null);
  protected readonly formSubmitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly formError = signal<ApiErrorInfo | null>(null);
  protected readonly selectedFormEventId = signal<number | null>(null);
  protected readonly selectedFormVenueId = signal<number | null>(null);

  protected readonly selectedFormEvent = computed(() => {
    const id = this.selectedFormEventId();
    return id !== null ? (this.events().find((e) => e.id === id) ?? null) : null;
  });

  protected readonly selectedFormVenue = computed(() => {
    const id = this.selectedFormVenueId();
    return id !== null ? (this.venues().find((v) => v.id === id) ?? null) : null;
  });

  // View details modal state
  protected readonly viewingSession = signal<Session | null>(null);

  // Deletion state
  protected readonly deletingId = signal<number | null>(null);

  protected readonly sessionForm = this.fb.nonNullable.group(
    {
      title: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(150)]],
      description: [''],
      eventId: [null as number | null, [Validators.required]],
      venueId: [null as number | null, [Validators.required]],
      speakerId: [null as number | null, [Validators.required]],
      startTime: ['', [Validators.required]],
      endTime: ['', [Validators.required]],
      sessionCapacity: [50 as number | null, [Validators.required, integerValidator(), Validators.min(1)]],
    },
    { validators: (group) => this.validateSessionRules(group) },
  );

  constructor() {
    this.sessionForm.controls.eventId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((val) => {
        this.selectedFormEventId.set(val !== null ? Number(val) : null);
      });

    this.sessionForm.controls.venueId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((val) => {
        this.selectedFormVenueId.set(val !== null ? Number(val) : null);
      });
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.confirmService.dialog()) {
      return;
    }
    if (this.formModalOpen() && !this.saving()) {
      this.closeFormModal();
      return;
    }
    if (this.viewingSession()) {
      this.closeViewModal();
    }
  }

  protected loadInitialData(): void {
    this.loading.set(true);
    this.initialLoadFailed.set(false);
    this.error.set(null);

    const eventId = this.selectedEventId() ?? undefined;

    forkJoin({
      sessions: this.sessionService.getAll(eventId),
      events: this.eventService.getAll(),
      venues: this.venueService.getAll(),
      speakers: this.speakerService.getAll(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ sessions, events, venues, speakers }) => {
          this.sessions.set(sessions);
          this.events.set(events);
          this.venues.set(venues);
          this.speakers.set(speakers);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.initialLoadFailed.set(true);
          this.error.set(extractApiError(err, 'Failed to load sessions.'));
          this.loading.set(false);
        },
      });
  }

  protected loadSessions(): void {
    this.loading.set(true);
    this.error.set(null);

    const eventId = this.selectedEventId() ?? undefined;
    this.sessionService
      .getAll(eventId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.sessions.set(list);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.error.set(extractApiError(err, 'Failed to load sessions.'));
          this.loading.set(false);
        },
      });
  }

  protected retryLoad(): void {
    if (this.initialLoadFailed()) {
      this.loadInitialData();
    } else {
      this.loadSessions();
    }
  }

  protected onEventFilterChange(event: globalThis.Event): void {
    const raw = (event.target as HTMLSelectElement).value;
    const nextId = raw === '' ? null : Number(raw);
    this.selectedEventId.set(nextId);
    this.loadSessions();
  }

  protected clearEventFilter(): void {
    this.selectedEventId.set(null);
    this.loadSessions();
  }

  protected getSlotGridClass(count: number): string {
    if (count >= 3) {
      return 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3';
    }
    if (count === 2) {
      return 'grid-cols-1 md:grid-cols-2';
    }
    return 'grid-cols-1';
  }

  protected openCreateModal(): void {
    this.editingSession.set(null);
    this.formSubmitted.set(false);
    this.formError.set(null);

    const defaultEventId = this.selectedEventId();
    const defaultEvent =
      defaultEventId !== null ? (this.events().find((e) => e.id === defaultEventId) ?? null) : null;

    this.sessionForm.reset({
      title: '',
      description: '',
      eventId: defaultEventId,
      venueId: null,
      speakerId: null,
      startTime: defaultEvent ? `${defaultEvent.startDate.slice(0, 10)}T09:00` : '',
      endTime: defaultEvent ? `${defaultEvent.startDate.slice(0, 10)}T10:00` : '',
      sessionCapacity: 50,
    });
    this.selectedFormEventId.set(defaultEventId);
    this.selectedFormVenueId.set(null);
    this.formModalOpen.set(true);
  }

  protected openEditModal(session: Session): void {
    this.editingSession.set(session);
    this.formSubmitted.set(false);
    this.formError.set(null);

    this.sessionForm.reset({
      title: session.title,
      description: session.description ?? '',
      eventId: session.event.id,
      venueId: session.venue.id,
      speakerId: session.speaker.id,
      startTime: normalizeDateTimeForInput(session.startTime),
      endTime: normalizeDateTimeForInput(session.endTime),
      sessionCapacity: session.sessionCapacity,
    });
    this.selectedFormEventId.set(session.event.id);
    this.selectedFormVenueId.set(session.venue.id);
    this.formModalOpen.set(true);
  }

  protected closeFormModal(): void {
    if (this.saving()) {
      return;
    }
    this.formModalOpen.set(false);
    this.editingSession.set(null);
    this.formError.set(null);
    this.formSubmitted.set(false);
  }

  protected submitSessionForm(): void {
    this.formSubmitted.set(true);
    this.sessionForm.markAllAsTouched();
    this.formError.set(null);

    if (this.sessionForm.invalid || this.saving()) {
      return;
    }

    const raw = this.sessionForm.getRawValue();
    const trimmedDescription = raw.description.trim();

    const payload: SessionPayload = {
      title: raw.title.trim(),
      description: trimmedDescription.length > 0 ? trimmedDescription : null,
      event: { id: Number(raw.eventId) },
      venue: { id: Number(raw.venueId) },
      speaker: { id: Number(raw.speakerId) },
      startTime: formatLocalDateTimeSeconds(raw.startTime),
      endTime: formatLocalDateTimeSeconds(raw.endTime),
      sessionCapacity: Number(raw.sessionCapacity),
    };

    const target = this.editingSession();
    this.saving.set(true);

    const request$ = target
      ? this.sessionService.update(target.id, payload)
      : this.sessionService.create(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.editingSession.set(null);
        this.formSubmitted.set(false);
        this.toastService.success(
          target ? `Session "${saved.title}" updated.` : `Session "${saved.title}" created.`,
        );
        this.loadSessions();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(extractApiError(err, 'Unable to save session.'));
      },
    });
  }

  protected showFieldError(field: SessionFieldName): boolean {
    return this.getFieldError(field) !== null;
  }

  protected getFieldError(field: SessionFieldName): string | null {
    const control = this.sessionForm.controls[field];
    const showControl = control.touched || this.formSubmitted();

    if (control.invalid && showControl && control.errors) {
      const errors = control.errors;
      const label = FIELD_LABELS[field];
      if (errors['required']) {
        return `${label} is required.`;
      }
      if (errors['maxlength']) {
        const maxLen = (errors['maxlength'] as { requiredLength: number }).requiredLength;
        return `${label} cannot exceed ${maxLen} characters.`;
      }
      if (errors['integer']) {
        return `${label} must be a whole number.`;
      }
      if (errors['min']) {
        const minVal = (errors['min'] as { min: number }).min;
        return `${label} must be at least ${minVal}.`;
      }
      return `Invalid ${label.toLowerCase()}.`;
    }

    const groupErrors = this.sessionForm.errors;
    if (!groupErrors) {
      return null;
    }

    if (field === 'endTime') {
      const showEnd =
        control.touched || this.sessionForm.controls.startTime.touched || this.formSubmitted();
      if (showEnd && groupErrors['endNotAfterStart']) {
        return 'End time must be after start time.';
      }
      if (
        (control.touched || this.sessionForm.controls.eventId.touched || this.formSubmitted()) &&
        groupErrors['endOutsideEvent']
      ) {
        const bounds = groupErrors['endOutsideEvent'] as { startDate: string; endDate: string };
        return `End time must fall within the event dates (${bounds.startDate} to ${bounds.endDate}).`;
      }
    }

    if (field === 'startTime') {
      const showStart =
        control.touched || this.sessionForm.controls.eventId.touched || this.formSubmitted();
      if (showStart && groupErrors['startOutsideEvent']) {
        const bounds = groupErrors['startOutsideEvent'] as { startDate: string; endDate: string };
        return `Start time must fall within the event dates (${bounds.startDate} to ${bounds.endDate}).`;
      }
    }

    if (field === 'sessionCapacity') {
      const showCap =
        control.touched || this.sessionForm.controls.venueId.touched || this.formSubmitted();
      if (showCap && groupErrors['exceedsVenueCapacity']) {
        const info = groupErrors['exceedsVenueCapacity'] as { maxCapacity: number };
        return `Session capacity cannot exceed the selected venue's capacity (${info.maxCapacity}).`;
      }
    }

    return null;
  }

  protected openViewModal(session: Session): void {
    this.viewingSession.set(session);
  }

  protected closeViewModal(): void {
    this.viewingSession.set(null);
  }

  protected editFromViewModal(session: Session): void {
    this.closeViewModal();
    this.openEditModal(session);
  }

  protected getCapacityRatioPct(session: Session): number {
    if (!session.venue || session.venue.capacity <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((session.sessionCapacity / session.venue.capacity) * 100));
  }

  protected downloadSessionIcs(session: Session, event?: globalThis.Event): void {
    event?.stopPropagation();

    const locationParts = [session.venue?.name, session.venue?.address]
      .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
      .map((part) => part.trim());
    const location = locationParts.join(', ');
    const description = `Event: ${session.event.title}\nSpeaker: ${session.speaker.fullName}`;

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EventFlow//Event Operations Management//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:session-${session.id}@eventflow.local`,
      `DTSTAMP:${formatIcsUtcTimestamp(new Date())}`,
      `DTSTART:${formatIcsLocalDateTime(session.startTime)}`,
      `DTEND:${formatIcsLocalDateTime(session.endTime)}`,
      `SUMMARY:${escapeIcsText(session.title)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ];

    const icsContent = `${lines.join('\r\n')}\r\n`;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = this.document.createElement('a');
    link.href = url;
    link.download = sanitizeIcsFileName(session.title);
    link.style.display = 'none';
    this.document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.toastService.info(`Calendar invite downloaded for "${session.title}".`);
  }

  protected async deleteSession(session: Session): Promise<void> {
    if (this.deletingId() !== null) {
      return;
    }

    const confirmed = await this.confirmService.confirm({
      title: 'Delete session',
      message: `Are you sure you want to delete "${session.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete session',
      cancelLabel: 'Cancel',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    this.deletingId.set(session.id);
    this.sessionService
      .delete(session.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deletingId.set(null);
          if (this.viewingSession()?.id === session.id) {
            this.closeViewModal();
          }
          this.toastService.success(`Session "${session.title}" deleted.`);
          this.loadSessions();
        },
        error: (err: unknown) => {
          this.deletingId.set(null);
          const errInfo = extractApiError(err, 'Failed to delete session.');
          this.toastService.error(errInfo.message);
        },
      });
  }

  private validateSessionRules(group: AbstractControl): ValidationErrors | null {
    const errors: ValidationErrors = {};

    const startTime = (group.get('startTime')?.value as string | undefined) ?? '';
    const endTime = (group.get('endTime')?.value as string | undefined) ?? '';
    const eventIdRaw = group.get('eventId')?.value as number | string | null | undefined;
    const venueIdRaw = group.get('venueId')?.value as number | string | null | undefined;
    const capRaw = group.get('sessionCapacity')?.value as number | string | null | undefined;

    if (startTime && endTime) {
      const startIso = formatLocalDateTimeSeconds(startTime);
      const endIso = formatLocalDateTimeSeconds(endTime);
      if (endIso <= startIso) {
        errors['endNotAfterStart'] = true;
      }
    }

    if (eventIdRaw !== null && eventIdRaw !== undefined && eventIdRaw !== '') {
      const evt = this.events().find((e) => e.id === Number(eventIdRaw));
      if (evt) {
        const evtStart = evt.startDate.slice(0, 10);
        const evtEnd = evt.endDate.slice(0, 10);

        if (startTime) {
          const startDatePart = startTime.slice(0, 10);
          if (startDatePart < evtStart || startDatePart > evtEnd) {
            errors['startOutsideEvent'] = { startDate: evtStart, endDate: evtEnd };
          }
        }
        if (endTime) {
          const endDatePart = endTime.slice(0, 10);
          if (endDatePart < evtStart || endDatePart > evtEnd) {
            errors['endOutsideEvent'] = { startDate: evtStart, endDate: evtEnd };
          }
        }
      }
    }

    if (
      venueIdRaw !== null &&
      venueIdRaw !== undefined &&
      venueIdRaw !== '' &&
      capRaw !== null &&
      capRaw !== undefined &&
      capRaw !== ''
    ) {
      const venue = this.venues().find((v) => v.id === Number(venueIdRaw));
      const capNum = Number(capRaw);
      if (venue && Number.isFinite(capNum) && Number.isInteger(capNum) && capNum > venue.capacity) {
        errors['exceedsVenueCapacity'] = { maxCapacity: venue.capacity };
      }
    }

    return Object.keys(errors).length > 0 ? errors : null;
  }
}
