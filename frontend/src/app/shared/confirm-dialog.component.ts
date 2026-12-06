import { Component, HostListener, inject } from '@angular/core';
import { ConfirmService } from './confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (confirmService.dialog(); as dialog) {
      <div
        class="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm animate-fade-in"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="'confirm-dialog-title'"
        (click)="onBackdropClick()"
      >
        <div
          class="glass animate-slide-up w-full max-w-md border-slate-600/35 p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-start gap-4">
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border {{
                dialog.variant === 'danger'
                  ? 'border-rose-400/35 bg-rose-500/15 text-rose-300'
                  : 'border-violet-400/35 bg-violet-500/15 text-violet-300'
              }}"
              aria-hidden="true"
            >
              @if (dialog.variant === 'danger') {
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                  />
                </svg>
              } @else {
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"
                  />
                </svg>
              }
            </div>

            <div class="min-w-0 flex-1">
              <h3 id="confirm-dialog-title" class="font-display text-lg font-semibold text-white">
                {{ dialog.title }}
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-slate-300">
                {{ dialog.message }}
              </p>
            </div>
          </div>

          <div class="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button type="button" class="btn-secondary" (click)="cancel()">
              {{ dialog.cancelLabel }}
            </button>
            <button
              type="button"
              [class]="dialog.variant === 'danger' ? 'btn-danger' : 'btn-gradient'"
              (click)="confirm()"
            >
              {{ dialog.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .btn-danger {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.5625rem 1.125rem;
      border-radius: 0.75rem;
      font-weight: 600;
      font-size: 0.875rem;
      color: #ffffff;
      background: linear-gradient(135deg, #e11d48 0%, #f43f5e 100%);
      border: 1px solid rgba(253, 164, 175, 0.3);
      box-shadow:
        0 6px 20px -6px rgba(225, 29, 72, 0.65),
        inset 0 1px 0 rgba(255, 255, 255, 0.2);
      transition:
        transform 180ms ease,
        box-shadow 180ms ease,
        filter 180ms ease;
      cursor: pointer;
    }

    .btn-danger:hover {
      filter: brightness(1.08);
      transform: translateY(-1px);
      box-shadow: 0 10px 26px -6px rgba(244, 63, 94, 0.7);
    }
  `,
})
export class ConfirmDialogComponent {
  protected readonly confirmService = inject(ConfirmService);

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.confirmService.dialog()) {
      this.cancel();
    }
  }

  protected onBackdropClick(): void {
    this.cancel();
  }

  protected cancel(): void {
    this.confirmService.resolve(false);
  }

  protected confirm(): void {
    this.confirmService.resolve(true);
  }
}
