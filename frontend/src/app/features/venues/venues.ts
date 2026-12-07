import { DatePipe, DecimalPipe } from '@angular/common';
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
import { Session, Venue, VenuePayload, VenueStatus } from '../../core/models';
import { SessionService, VenueService } from '../../core/services';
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
import {
  buildGoogleMapsSearchUrl,
  GoogleMapsEmbedPipe,
} from '../../shared/google-maps-url.pipe';

type VenueStatusFilter = 'ALL' | VenueStatus;
type VenueFieldName =
  | 'venueCode'
  | 'name'
  | 'location'
  | 'address'
  | 'city'
  | 'capacity'
  | 'facilities'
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

const FIELD_LABELS: Record<VenueFieldName, string> = {
  venueCode: 'Venue code',
  name: 'Venue name',
  location: 'Location',
  address: 'Address',
  city: 'City',
  capacity: 'Capacity',
  facilities: 'Facilities',
  status: 'Status',
};

@Component({
  selector: 'app-venues',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    StatusBadgeComponent,
    EmptyStateComponent,
    LoadingSkeletonComponent,
    GoogleMapsEmbedPipe,
    ErrorPlugIllustrationComponent,
    WaveDividerComponent,
  ],
  templateUrl: './venues.html',
  styleUrl: './venues.css',
})
export class VenuesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly venueService = inject(VenueService);
  private readonly sessionService = inject(SessionService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly venues = signal<Venue[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<ApiErrorInfo | null>(null);

  protected readonly searchQuery = signal('');
  protected readonly statusFilter = signal<VenueStatusFilter>('ALL');

  protected readonly filteredVenues = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();

    return this.venues().filter((venue) => {
      if (status !== 'ALL' && venue.status !== status) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        venue.venueCode.toLowerCase().includes(query) ||
        venue.name.toLowerCase().includes(query) ||
        venue.city.toLowerCase().includes(query)
      );
    });
  });

  protected readonly hasActiveFilters = computed(
    () => this.searchQuery().trim().length > 0 || this.statusFilter() !== 'ALL',
  );

  // Add / Edit modal state
  protected readonly formModalOpen = signal(false);
  protected readonly editingVenue = signal<Venue | null>(null);
  protected readonly formSubmitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly formError = signal<ApiErrorInfo | null>(null);

  // View details modal state
  protected readonly viewingVenue = signal<Venue | null>(null);
  protected readonly venueSessions = signal<Session[]>([]);
  protected readonly sessionsLoading = signal(false);
  protected readonly sessionsError = signal<ApiErrorInfo | null>(null);
  protected readonly mapLoaded = signal(false);

  // Row deletion state
  protected readonly deletingId = signal<number | null>(null);

  protected readonly venueForm = this.fb.nonNullable.group({
    venueCode: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(30)]],
    name: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(120)]],
    location: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(150)]],
    address: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(255)]],
    city: ['', [Validators.required, nonBlankRequiredValidator(), Validators.maxLength(100)]],
    capacity: [100 as number | null, [Validators.required, integerValidator(), Validators.min(1)]],
    facilities: [''],
    status: ['AVAILABLE' as VenueStatus, [Validators.required]],
  });

  ngOnInit(): void {
    this.loadVenues();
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
    if (this.viewingVenue()) {
      this.closeViewModal();
    }
  }

  protected loadVenues(): void {
    this.loading.set(true);
    this.error.set(null);

    this.venueService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.venues.set(list);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.error.set(extractApiError(err, 'Failed to load venues.'));
          this.loading.set(false);
        },
      });
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
  }

  protected onStatusFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as VenueStatusFilter;
    this.statusFilter.set(value);
  }

  protected clearFilters(): void {
    this.searchQuery.set('');
    this.statusFilter.set('ALL');
  }

  protected openCreateModal(): void {
    this.editingVenue.set(null);
    this.formSubmitted.set(false);
    this.formError.set(null);
    this.venueForm.reset({
      venueCode: '',
      name: '',
      location: '',
      address: '',
      city: '',
      capacity: 100,
      facilities: '',
      status: 'AVAILABLE',
    });
    this.formModalOpen.set(true);
  }

  protected openEditModal(venue: Venue): void {
    this.editingVenue.set(venue);
    this.formSubmitted.set(false);
    this.formError.set(null);
    this.venueForm.reset({
      venueCode: venue.venueCode,
      name: venue.name,
      location: venue.location,
      address: venue.address,
      city: venue.city,
      capacity: venue.capacity,
      facilities: venue.facilities ?? '',
      status: venue.status,
    });
    this.formModalOpen.set(true);
  }

  protected closeFormModal(): void {
    if (this.saving()) {
      return;
    }
    this.formModalOpen.set(false);
    this.editingVenue.set(null);
    this.formError.set(null);
    this.formSubmitted.set(false);
  }

  protected submitVenueForm(): void {
    this.formSubmitted.set(true);
    this.venueForm.markAllAsTouched();
    this.formError.set(null);

    if (this.venueForm.invalid || this.saving()) {
      return;
    }

    const raw = this.venueForm.getRawValue();
    const trimmedFacilities = raw.facilities.trim();
    const payload: VenuePayload = {
      venueCode: raw.venueCode.trim(),
      name: raw.name.trim(),
      location: raw.location.trim(),
      address: raw.address.trim(),
      city: raw.city.trim(),
      capacity: Number(raw.capacity),
      facilities: trimmedFacilities.length > 0 ? trimmedFacilities : null,
      status: raw.status,
    };

    const target = this.editingVenue();
    this.saving.set(true);

    const request$ = target
      ? this.venueService.update(target.id, payload)
      : this.venueService.create(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.editingVenue.set(null);
        this.formSubmitted.set(false);
        this.toastService.success(
          target ? `Venue "${saved.name}" updated.` : `Venue "${saved.name}" created.`,
        );
        this.loadVenues();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(extractApiError(err, 'Unable to save venue.'));
      },
    });
  }

  protected showFieldError(field: VenueFieldName): boolean {
    const control = this.venueForm.controls[field];
    return control.invalid && (control.touched || this.formSubmitted());
  }

  protected getFieldError(field: VenueFieldName): string | null {
    const control = this.venueForm.controls[field];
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

  protected openViewModal(venue: Venue): void {
    this.mapLoaded.set(false);
    this.viewingVenue.set(venue);
    this.loadSessionsForVenue(venue.id);
  }

  protected closeViewModal(): void {
    this.viewingVenue.set(null);
    this.venueSessions.set([]);
    this.sessionsError.set(null);
    this.sessionsLoading.set(false);
    this.mapLoaded.set(false);
  }

  protected getGoogleMapsSearchUrl(venue: Venue): string | null {
    return buildGoogleMapsSearchUrl(venue.address, venue.city);
  }

  protected editFromViewModal(venue: Venue): void {
    this.closeViewModal();
    this.openEditModal(venue);
  }

  protected loadSessionsForVenue(venueId: number): void {
    this.sessionsLoading.set(true);
    this.sessionsError.set(null);
    this.venueSessions.set([]);

    this.sessionService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (sessions) => {
          const matching = sessions
            .filter((session) => session.venue?.id === venueId)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          this.venueSessions.set(matching);
          this.sessionsLoading.set(false);
        },
        error: (err: unknown) => {
          this.sessionsError.set(extractApiError(err, 'Failed to load sessions for this venue.'));
          this.sessionsLoading.set(false);
        },
      });
  }

  protected async deleteVenue(venue: Venue): Promise<void> {
    if (this.deletingId() !== null) {
      return;
    }

    const confirmed = await this.confirmService.confirm({
      title: 'Delete venue',
      message: `Are you sure you want to delete "${venue.name}" (${venue.venueCode})? This action cannot be undone.`,
      confirmLabel: 'Delete venue',
      cancelLabel: 'Cancel',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    this.deletingId.set(venue.id);
    this.venueService
      .delete(venue.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deletingId.set(null);
          this.toastService.success(`Venue "${venue.name}" deleted.`);
          this.loadVenues();
        },
        error: (err: unknown) => {
          this.deletingId.set(null);
          const errInfo = extractApiError(err, 'Failed to delete venue.');
          this.toastService.error(errInfo.message);
        },
      });
  }
}
