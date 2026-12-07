import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventPayload, EventStatus } from '../../core/models';
import { EventService } from '../../core/services';
import { ApiErrorInfo, extractApiError } from '../../core/utils/api-error';
import {
  ErrorPlugIllustrationComponent,
  LoadingSkeletonComponent,
  ToastService,
  WaveDividerComponent,
} from '../../shared';

type EventFieldName =
  | 'eventCode'
  | 'title'
  | 'eventType'
  | 'description'
  | 'startDate'
  | 'endDate'
  | 'maxCapacity'
  | 'status';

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

function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const startDate = group.get('startDate')?.value as string | undefined;
  const endDate = group.get('endDate')?.value as string | undefined;

  if (!startDate || !endDate) {
    return null;
  }
  if (endDate < startDate) {
    return { dateRange: true };
  }
  return null;
}

const FIELD_LABELS: Record<EventFieldName, string> = {
  eventCode: 'Event code',
  title: 'Event title',
  eventType: 'Event type',
  description: 'Description',
  startDate: 'Start date',
  endDate: 'End date',
  maxCapacity: 'Max capacity',
  status: 'Status',
};

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LoadingSkeletonComponent,
    ErrorPlugIllustrationComponent,
    WaveDividerComponent,
  ],
  templateUrl: './event-form.html',
  styleUrl: './event-form.css',
})
export class EventFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly eventService = inject(EventService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly eventId = signal<number | null>(null);
  protected readonly isEditMode = computed(() => this.eventId() !== null);

  protected readonly loading = signal(false);
  protected readonly loadError = signal<ApiErrorInfo | null>(null);
  protected readonly formSubmitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly submitError = signal<ApiErrorInfo | null>(null);

  protected readonly eventTypes = ['CONFERENCE', 'WORKSHOP', 'INTERNAL'] as const;
  protected readonly eventStatuses: readonly EventStatus[] = [
    'DRAFT',
    'PUBLISHED',
    'ONGOING',
    'COMPLETED',
    'CANCELLED',
  ];

  protected readonly eventForm = this.fb.nonNullable.group(
    {
      eventCode: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(30)]],
      title: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(150)]],
      eventType: ['CONFERENCE', [Validators.required]],
      description: [''],
      startDate: ['', [Validators.required]],
      endDate: ['', [Validators.required]],
      maxCapacity: [200 as number | null, [Validators.required, integerValidator(), Validators.min(1)]],
      status: ['DRAFT' as EventStatus, [Validators.required]],
    },
    { validators: dateRangeValidator },
  );

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const idParam = params.get('id');
      if (!idParam) {
        this.eventId.set(null);
        this.loadError.set(null);
        this.loading.set(false);
        this.formSubmitted.set(false);
        this.submitError.set(null);
        return;
      }

      const parsed = Number(idParam);
      if (!Number.isInteger(parsed) || parsed <= 0) {
        this.eventId.set(parsed);
        this.loadError.set({ message: 'Invalid event ID.', details: [] });
        this.loading.set(false);
        return;
      }

      this.eventId.set(parsed);
      this.loadEventForEdit(parsed);
    });
  }

  protected loadEventForEdit(id: number): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.submitError.set(null);

    this.eventService
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (event) => {
          this.eventForm.reset({
            eventCode: event.eventCode,
            title: event.title,
            eventType: event.eventType,
            description: event.description ?? '',
            startDate: event.startDate.slice(0, 10),
            endDate: event.endDate.slice(0, 10),
            maxCapacity: event.maxCapacity,
            status: event.status,
          });
          this.formSubmitted.set(false);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.loadError.set(extractApiError(err, 'Failed to load event details.'));
          this.loading.set(false);
        },
      });
  }

  protected retryLoad(): void {
    const id = this.eventId();
    if (id !== null && Number.isInteger(id) && id > 0) {
      this.loadEventForEdit(id);
    }
  }

  protected submitForm(): void {
    this.formSubmitted.set(true);
    this.eventForm.markAllAsTouched();
    this.submitError.set(null);

    if (this.eventForm.invalid || this.saving()) {
      return;
    }

    const raw = this.eventForm.getRawValue();
    const trimmedDescription = raw.description.trim();
    const payload: EventPayload = {
      eventCode: raw.eventCode.trim(),
      title: raw.title.trim(),
      eventType: raw.eventType,
      description: trimmedDescription.length > 0 ? trimmedDescription : null,
      startDate: raw.startDate,
      endDate: raw.endDate,
      maxCapacity: Number(raw.maxCapacity),
      status: raw.status,
    };

    const targetId = this.eventId();
    this.saving.set(true);

    const request$ =
      targetId !== null
        ? this.eventService.update(targetId, payload)
        : this.eventService.create(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.toastService.success(
          targetId !== null
            ? `Event "${saved.title}" updated.`
            : `Event "${saved.title}" created.`,
        );
        void this.router.navigate(['/events']);
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.submitError.set(extractApiError(err, 'Unable to save event.'));
      },
    });
  }

  protected showFieldError(field: EventFieldName): boolean {
    const control = this.eventForm.controls[field];
    const hasControlError = control.invalid && (control.touched || this.formSubmitted());
    if (hasControlError) {
      return true;
    }
    if (field === 'endDate') {
      const startTouched = this.eventForm.controls.startDate.touched;
      return (
        this.eventForm.hasError('dateRange') &&
        (control.touched || startTouched || this.formSubmitted())
      );
    }
    return false;
  }

  protected getFieldError(field: EventFieldName): string | null {
    const control = this.eventForm.controls[field];
    const show = control.touched || this.formSubmitted();

    if (control.invalid && show && control.errors) {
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

    if (
      field === 'endDate' &&
      this.eventForm.hasError('dateRange') &&
      (control.touched || this.eventForm.controls.startDate.touched || this.formSubmitted())
    ) {
      return 'End date must not be before start date.';
    }

    return null;
  }
}
