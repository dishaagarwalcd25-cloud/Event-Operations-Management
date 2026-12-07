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
import {
  Event as EventModel,
  Registration,
  RegistrationPayload,
  RegistrationStatus,
} from '../../core/models';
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

type RegistrationFieldName = 'eventId' | 'attendeeName' | 'attendeeEmail' | 'phone' | 'status';

function nonBlankRequiredValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: unknown = control.value;
    if (typeof value === 'string' && value.trim().length === 0) {
      return { required: true };
    }
    return null;
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const FIELD_LABELS: Record<RegistrationFieldName, string> = {
  eventId: 'Event',
  attendeeName: 'Attendee name',
  attendeeEmail: 'Attendee email',
  phone: 'Phone',
  status: 'Status',
};

@Component({
  selector: 'app-registrations',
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
  templateUrl: './registrations.html',
  styleUrl: './registrations.css',
})
export class RegistrationsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly registrationService = inject(RegistrationService);
  private readonly eventService = inject(EventService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  protected readonly allRegistrations = signal<Registration[]>([]);
  protected readonly events = signal<EventModel[]>([]);
  protected readonly loading = signal(true);
  protected readonly initialLoadFailed = signal(false);
  protected readonly error = signal<ApiErrorInfo | null>(null);

  protected readonly selectedEventId = signal<number | null>(null);
  protected readonly searchQuery = signal('');

  protected readonly filtered = computed(() => {
    const eventId = this.selectedEventId();
    const query = this.searchQuery().trim().toLowerCase();

    return this.allRegistrations().filter((reg) => {
      if (eventId !== null && reg.event?.id !== eventId) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        reg.attendeeName.toLowerCase().includes(query) ||
        reg.attendeeEmail.toLowerCase().includes(query) ||
        reg.ticketCode.toLowerCase().includes(query) ||
        (reg.event?.eventCode ?? '').toLowerCase().includes(query)
      );
    });
  });

  protected readonly selectedEvent = computed(() => {
    const id = this.selectedEventId();
    return id !== null ? (this.events().find((e) => e.id === id) ?? null) : null;
  });

  protected readonly eventCapacityCounts = computed(() => {
    if (this.selectedEventId() === null) {
      return null;
    }
    let active = 0;
    let cancelled = 0;
    for (const reg of this.filtered()) {
      if (reg.status === 'CANCELLED') {
        cancelled++;
      } else {
        active++;
      }
    }
    return { active, cancelled };
  });

  protected readonly selectedEventUtilizationPct = computed(() => {
    const evt = this.selectedEvent();
    const counts = this.eventCapacityCounts();
    if (!evt || !counts || evt.maxCapacity <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((counts.active / evt.maxCapacity) * 100));
  });

  protected readonly capacityBarClass = computed(() => {
    const pct = this.selectedEventUtilizationPct();
    if (pct >= 90) {
      return 'from-rose-500 to-amber-400';
    }
    if (pct >= 65) {
      return 'from-violet-500 to-cyan-400';
    }
    return 'from-indigo-500 to-blue-400';
  });

  protected readonly hasActiveFilters = computed(
    () => this.selectedEventId() !== null || this.searchQuery().trim().length > 0,
  );

  // Add / Edit modal state
  protected readonly formModalOpen = signal(false);
  protected readonly editingRegistration = signal<Registration | null>(null);
  protected readonly formSubmitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly formError = signal<ApiErrorInfo | null>(null);

  // Row action states
  protected readonly cancellingId = signal<number | null>(null);
  protected readonly deletingId = signal<number | null>(null);

  protected readonly registrationStatuses: readonly RegistrationStatus[] = [
    'CONFIRMED',
    'CHECKED_IN',
    'CANCELLED',
  ];

  protected readonly registrationForm = this.fb.nonNullable.group({
    eventId: [null as number | null, [Validators.required]],
    attendeeName: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(120)]],
    attendeeEmail: [
      '',
      [
        Validators.required,
        nonBlankRequiredValidator(),
        Validators.email,
        Validators.maxLength(150),
      ],
    ],
    phone: ['', [Validators.maxLength(25)]],
    status: ['CONFIRMED' as RegistrationStatus, [Validators.required]],
  });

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
    }
  }

  protected loadInitialData(): void {
    this.loading.set(true);
    this.initialLoadFailed.set(false);
    this.error.set(null);

    forkJoin({
      events: this.eventService.getAll(),
      registrations: this.registrationService.getAll(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ events, registrations }) => {
          this.events.set(events);
          this.allRegistrations.set(registrations);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.initialLoadFailed.set(true);
          this.error.set(extractApiError(err, 'Failed to load registrations.'));
          this.loading.set(false);
        },
      });
  }

  protected loadRegistrations(): void {
    this.loading.set(true);
    this.error.set(null);

    this.registrationService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (registrations) => {
          this.allRegistrations.set(registrations);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.error.set(extractApiError(err, 'Failed to load registrations.'));
          this.loading.set(false);
        },
      });
  }

  protected retryLoad(): void {
    if (this.initialLoadFailed()) {
      this.loadInitialData();
    } else {
      this.loadRegistrations();
    }
  }

  protected onEventFilterChange(event: globalThis.Event): void {
    const raw = (event.target as HTMLSelectElement).value;
    const nextId = raw === '' ? null : Number(raw);
    this.selectedEventId.set(nextId);
  }

  protected onSearchInput(event: globalThis.Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
  }

  protected clearFilters(): void {
    this.selectedEventId.set(null);
    this.searchQuery.set('');
  }

  protected hasTimeComponent(dateStr: string): boolean {
    return dateStr.includes('T');
  }

  protected exportCsv(): void {
    const rows = this.filtered();
    if (rows.length === 0) {
      return;
    }

    const headers = [
      'Ticket Code',
      'Attendee Name',
      'Email',
      'Phone',
      'Event Code',
      'Event Title',
      'Status',
      'Registration Date',
    ];

    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((reg) =>
        [
          reg.ticketCode,
          reg.attendeeName,
          reg.attendeeEmail,
          reg.phone ?? '',
          reg.event?.eventCode ?? '',
          reg.event?.title ?? '',
          reg.status,
          reg.registrationDate,
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];

    const csvContent = lines.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = this.document.createElement('a');
    link.href = url;
    link.download = 'registrations.csv';
    link.style.display = 'none';
    this.document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.toastService.info(`Exported ${rows.length} registrations to registrations.csv.`);
  }

  protected openCreateModal(): void {
    this.editingRegistration.set(null);
    this.formSubmitted.set(false);
    this.formError.set(null);

    this.registrationForm.reset({
      eventId: this.selectedEventId(),
      attendeeName: '',
      attendeeEmail: '',
      phone: '',
      status: 'CONFIRMED',
    });
    this.formModalOpen.set(true);
  }

  protected openEditModal(reg: Registration): void {
    this.editingRegistration.set(reg);
    this.formSubmitted.set(false);
    this.formError.set(null);

    this.registrationForm.reset({
      eventId: reg.event.id,
      attendeeName: reg.attendeeName,
      attendeeEmail: reg.attendeeEmail,
      phone: reg.phone ?? '',
      status: reg.status,
    });
    this.formModalOpen.set(true);
  }

  protected closeFormModal(): void {
    if (this.saving()) {
      return;
    }
    this.formModalOpen.set(false);
    this.editingRegistration.set(null);
    this.formError.set(null);
    this.formSubmitted.set(false);
  }

  protected submitRegistrationForm(): void {
    this.formSubmitted.set(true);
    this.registrationForm.markAllAsTouched();
    this.formError.set(null);

    if (this.registrationForm.invalid || this.saving()) {
      return;
    }

    const raw = this.registrationForm.getRawValue();
    const trimmedPhone = raw.phone.trim();
    const target = this.editingRegistration();

    const payload: RegistrationPayload = {
      event: { id: Number(raw.eventId) },
      attendeeName: raw.attendeeName.trim(),
      attendeeEmail: raw.attendeeEmail.trim(),
      phone: trimmedPhone.length > 0 ? trimmedPhone : null,
      status: raw.status,
      ...(target
        ? {
            ticketCode: target.ticketCode,
            registrationDate: target.registrationDate,
          }
        : {}),
    };

    this.saving.set(true);

    const request$ = target
      ? this.registrationService.update(target.id, payload)
      : this.registrationService.create(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.editingRegistration.set(null);
        this.formSubmitted.set(false);
        this.toastService.success(
          target
            ? `Registration for "${saved.attendeeName}" updated.`
            : `Registration created (${saved.ticketCode}).`,
        );
        this.loadRegistrations();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(extractApiError(err, 'Unable to save registration.'));
      },
    });
  }

  protected showFieldError(field: RegistrationFieldName): boolean {
    const control = this.registrationForm.controls[field];
    return control.invalid && (control.touched || this.formSubmitted());
  }

  protected getFieldError(field: RegistrationFieldName): string | null {
    const control = this.registrationForm.controls[field];
    if (!control.invalid || (!control.touched && !this.formSubmitted())) {
      return null;
    }
    const errors = control.errors;
    if (!errors) {
      return null;
    }

    const label = FIELD_LABELS[field];
    if (errors['required']) {
      return `${label} is required.`;
    }
    if (errors['email']) {
      return 'Enter a valid email address.';
    }
    if (errors['maxlength']) {
      const maxLen = (errors['maxlength'] as { requiredLength: number }).requiredLength;
      return `${label} cannot exceed ${maxLen} characters.`;
    }
    return `Invalid ${label.toLowerCase()}.`;
  }

  protected async cancelRegistration(reg: Registration): Promise<void> {
    if (reg.status === 'CANCELLED' || this.cancellingId() !== null) {
      return;
    }

    const confirmed = await this.confirmService.confirm({
      title: 'Cancel registration',
      message: `Cancel ticket ${reg.ticketCode} for "${reg.attendeeName}"?`,
      confirmLabel: 'Cancel registration',
      cancelLabel: 'Keep active',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    const payload: RegistrationPayload = {
      event: { id: reg.event.id },
      attendeeName: reg.attendeeName,
      attendeeEmail: reg.attendeeEmail,
      phone: reg.phone ?? null,
      ticketCode: reg.ticketCode,
      status: 'CANCELLED',
      registrationDate: reg.registrationDate,
    };

    this.cancellingId.set(reg.id);
    this.registrationService
      .update(reg.id, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.cancellingId.set(null);
          this.toastService.success(`Registration ${reg.ticketCode} cancelled.`);
          this.loadRegistrations();
        },
        error: (err: unknown) => {
          this.cancellingId.set(null);
          const errInfo = extractApiError(err, 'Failed to cancel registration.');
          this.toastService.error(errInfo.message);
        },
      });
  }

  protected async deleteRegistration(reg: Registration): Promise<void> {
    if (this.deletingId() !== null) {
      return;
    }

    const confirmed = await this.confirmService.confirm({
      title: 'Delete registration',
      message: `Are you sure you want to delete ticket ${reg.ticketCode} (${reg.attendeeName})? This action cannot be undone.`,
      confirmLabel: 'Delete registration',
      cancelLabel: 'Cancel',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    this.deletingId.set(reg.id);
    this.registrationService
      .delete(reg.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deletingId.set(null);
          this.toastService.success(`Registration ${reg.ticketCode} deleted.`);
          this.loadRegistrations();
        },
        error: (err: unknown) => {
          this.deletingId.set(null);
          const errInfo = extractApiError(err, 'Failed to delete registration.');
          this.toastService.error(errInfo.message);
        },
      });
  }
}
