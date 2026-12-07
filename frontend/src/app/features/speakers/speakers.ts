import { DatePipe } from '@angular/common';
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
import { Session, Speaker, SpeakerPayload } from '../../core/models';
import { SessionService, SpeakerService } from '../../core/services';
import { ApiErrorInfo, extractApiError } from '../../core/utils/api-error';
import {
  ConfirmService,
  EmptyStateComponent,
  ErrorPlugIllustrationComponent,
  LoadingSkeletonComponent,
  ToastService,
  WaveDividerComponent,
} from '../../shared';

type SpeakerFieldName = 'fullName' | 'email' | 'phone' | 'organization' | 'expertise' | 'bio';

function nonBlankRequiredValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: unknown = control.value;
    if (typeof value === 'string' && value.trim().length === 0) {
      return { required: true };
    }
    return null;
  };
}

const FIELD_LABELS: Record<SpeakerFieldName, string> = {
  fullName: 'Full name',
  email: 'Email',
  phone: 'Phone',
  organization: 'Organization',
  expertise: 'Expertise',
  bio: 'Bio',
};

@Component({
  selector: 'app-speakers',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    EmptyStateComponent,
    LoadingSkeletonComponent,
    ErrorPlugIllustrationComponent,
    WaveDividerComponent,
  ],
  templateUrl: './speakers.html',
  styleUrl: './speakers.css',
})
export class SpeakersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly speakerService = inject(SpeakerService);
  private readonly sessionService = inject(SessionService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly speakers = signal<Speaker[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<ApiErrorInfo | null>(null);

  protected readonly searchQuery = signal('');

  protected readonly filteredSpeakers = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return this.speakers();
    }

    return this.speakers().filter((speaker) => {
      return (
        speaker.fullName.toLowerCase().includes(query) ||
        speaker.email.toLowerCase().includes(query) ||
        (speaker.organization ?? '').toLowerCase().includes(query) ||
        (speaker.expertise ?? '').toLowerCase().includes(query)
      );
    });
  });

  protected readonly hasActiveFilters = computed(() => this.searchQuery().trim().length > 0);

  // Add / Edit modal state
  protected readonly formModalOpen = signal(false);
  protected readonly editingSpeaker = signal<Speaker | null>(null);
  protected readonly formSubmitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly formError = signal<ApiErrorInfo | null>(null);

  // View details modal state
  protected readonly viewingSpeaker = signal<Speaker | null>(null);
  protected readonly speakerSessions = signal<Session[]>([]);
  protected readonly sessionsLoading = signal(false);
  protected readonly sessionsError = signal<ApiErrorInfo | null>(null);

  // Row deletion state
  protected readonly deletingId = signal<number | null>(null);

  protected readonly speakerForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(120)]],
    email: [
      '',
      [
        Validators.required,
        nonBlankRequiredValidator(),
        Validators.email,
        Validators.maxLength(150),
      ],
    ],
    phone: ['', [Validators.maxLength(25)]],
    organization: ['', [Validators.maxLength(150)]],
    expertise: ['', [Validators.maxLength(150)]],
    bio: [''],
  });

  ngOnInit(): void {
    this.loadSpeakers();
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
    if (this.viewingSpeaker()) {
      this.closeViewModal();
    }
  }

  protected loadSpeakers(): void {
    this.loading.set(true);
    this.error.set(null);

    this.speakerService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.speakers.set(list);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.error.set(extractApiError(err, 'Failed to load speakers.'));
          this.loading.set(false);
        },
      });
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
  }

  protected openCreateModal(): void {
    this.editingSpeaker.set(null);
    this.formSubmitted.set(false);
    this.formError.set(null);
    this.speakerForm.reset({
      fullName: '',
      email: '',
      phone: '',
      organization: '',
      expertise: '',
      bio: '',
    });
    this.formModalOpen.set(true);
  }

  protected openEditModal(speaker: Speaker): void {
    this.editingSpeaker.set(speaker);
    this.formSubmitted.set(false);
    this.formError.set(null);
    this.speakerForm.reset({
      fullName: speaker.fullName,
      email: speaker.email,
      phone: speaker.phone ?? '',
      organization: speaker.organization ?? '',
      expertise: speaker.expertise ?? '',
      bio: speaker.bio ?? '',
    });
    this.formModalOpen.set(true);
  }

  protected closeFormModal(): void {
    if (this.saving()) {
      return;
    }
    this.formModalOpen.set(false);
    this.editingSpeaker.set(null);
    this.formError.set(null);
    this.formSubmitted.set(false);
  }

  protected submitSpeakerForm(): void {
    this.formSubmitted.set(true);
    this.speakerForm.markAllAsTouched();
    this.formError.set(null);

    if (this.speakerForm.invalid || this.saving()) {
      return;
    }

    const raw = this.speakerForm.getRawValue();
    const toOptional = (val: string): string | null => {
      const trimmed = val.trim();
      return trimmed.length > 0 ? trimmed : null;
    };

    const payload: SpeakerPayload = {
      fullName: raw.fullName.trim(),
      email: raw.email.trim(),
      phone: toOptional(raw.phone),
      organization: toOptional(raw.organization),
      expertise: toOptional(raw.expertise),
      bio: toOptional(raw.bio),
    };

    const target = this.editingSpeaker();
    this.saving.set(true);

    const request$ = target
      ? this.speakerService.update(target.id, payload)
      : this.speakerService.create(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.editingSpeaker.set(null);
        this.formSubmitted.set(false);
        this.toastService.success(
          target ? `Speaker "${saved.fullName}" updated.` : `Speaker "${saved.fullName}" created.`,
        );
        this.loadSpeakers();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(extractApiError(err, 'Unable to save speaker.'));
      },
    });
  }

  protected showFieldError(field: SpeakerFieldName): boolean {
    const control = this.speakerForm.controls[field];
    return control.invalid && (control.touched || this.formSubmitted());
  }

  protected getFieldError(field: SpeakerFieldName): string | null {
    const control = this.speakerForm.controls[field];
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

  protected openViewModal(speaker: Speaker): void {
    this.viewingSpeaker.set(speaker);
    this.loadSessionsForSpeaker(speaker.id);
  }

  protected closeViewModal(): void {
    this.viewingSpeaker.set(null);
    this.speakerSessions.set([]);
    this.sessionsError.set(null);
    this.sessionsLoading.set(false);
  }

  protected editFromViewModal(speaker: Speaker): void {
    this.closeViewModal();
    this.openEditModal(speaker);
  }

  protected loadSessionsForSpeaker(speakerId: number): void {
    this.sessionsLoading.set(true);
    this.sessionsError.set(null);
    this.speakerSessions.set([]);

    this.sessionService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (sessions) => {
          const matching = sessions
            .filter((session) => session.speaker?.id === speakerId)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          this.speakerSessions.set(matching);
          this.sessionsLoading.set(false);
        },
        error: (err: unknown) => {
          this.sessionsError.set(extractApiError(err, 'Failed to load sessions by this speaker.'));
          this.sessionsLoading.set(false);
        },
      });
  }

  protected async deleteSpeaker(speaker: Speaker): Promise<void> {
    if (this.deletingId() !== null) {
      return;
    }

    const confirmed = await this.confirmService.confirm({
      title: 'Delete speaker',
      message: `Are you sure you want to delete "${speaker.fullName}"? This action cannot be undone.`,
      confirmLabel: 'Delete speaker',
      cancelLabel: 'Cancel',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    this.deletingId.set(speaker.id);
    this.speakerService
      .delete(speaker.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deletingId.set(null);
          this.toastService.success(`Speaker "${speaker.fullName}" deleted.`);
          this.loadSpeakers();
        },
        error: (err: unknown) => {
          this.deletingId.set(null);
          const errInfo = extractApiError(err, 'Failed to delete speaker.');
          this.toastService.error(errInfo.message);
        },
      });
  }
}
