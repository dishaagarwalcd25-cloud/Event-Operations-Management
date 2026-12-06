import { Component, inject } from '@angular/core';
import { ToastService, ToastType } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div
      class="pointer-events-none fixed top-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
      aria-live="polite"
      aria-atomic="false"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast-slide-in pointer-events-auto glass flex items-start gap-3 p-4 shadow-2xl {{
            getContainerClasses(toast.type)
          }}"
          [attr.role]="toast.type === 'error' ? 'alert' : 'status'"
        >
          <div
            class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border {{
              getIconWrapperClasses(toast.type)
            }}"
            aria-hidden="true"
          >
            @switch (toast.type) {
              @case ('success') {
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7" />
                </svg>
              }
              @case ('error') {
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
                  />
                </svg>
              }
              @default {
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
                  />
                </svg>
              }
            }
          </div>

          <div class="min-w-0 flex-1">
            @if (toast.title) {
              <p class="font-display text-xs font-semibold uppercase tracking-wider {{ getTitleClasses(toast.type) }}">
                {{ toast.title }}
              </p>
            }
            <p class="mt-0.5 text-sm leading-snug text-slate-100 break-words">
              {{ toast.message }}
            </p>
          </div>

          <button
            type="button"
            class="shrink-0 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-white"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Dismiss notification"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    @keyframes toastSlideIn {
      from {
        opacity: 0;
        transform: translateX(24px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateX(0) scale(1);
      }
    }

    .toast-slide-in {
      animation: toastSlideIn 260ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
  `,
})
export class ToastContainerComponent {
  protected readonly toastService = inject(ToastService);

  protected getContainerClasses(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'border-emerald-400/35 shadow-[0_14px_38px_-10px_rgba(16,185,129,0.28)]';
      case 'error':
        return 'border-rose-400/40 shadow-[0_14px_38px_-10px_rgba(244,63,94,0.32)]';
      case 'info':
        return 'border-sky-400/35 shadow-[0_14px_38px_-10px_rgba(56,189,248,0.28)]';
    }
  }

  protected getIconWrapperClasses(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300';
      case 'error':
        return 'border-rose-400/35 bg-rose-500/15 text-rose-300';
      case 'info':
        return 'border-sky-400/35 bg-sky-500/15 text-sky-300';
    }
  }

  protected getTitleClasses(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'text-emerald-300';
      case 'error':
        return 'text-rose-300';
      case 'info':
        return 'text-sky-300';
    }
  }
}
