import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
  title?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toastsSignal = signal<ToastItem[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 1;

  readonly toasts = this.toastsSignal.asReadonly();

  show(message: string, type: ToastType = 'info', title?: string, durationMs = 4000): number {
    const id = this.nextId++;
    const item: ToastItem = { id, type, message, title };

    this.toastsSignal.update((current) => [...current, item]);

    if (durationMs > 0) {
      const timer = setTimeout(() => {
        this.dismiss(id);
      }, durationMs);
      this.timers.set(id, timer);
    }

    return id;
  }

  success(message: string, title = 'Success', durationMs = 4000): number {
    return this.show(message, 'success', title, durationMs);
  }

  error(message: string, title = 'Error', durationMs = 4000): number {
    return this.show(message, 'error', title, durationMs);
  }

  info(message: string, title = 'Info', durationMs = 4000): number {
    return this.show(message, 'info', title, durationMs);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this.toastsSignal.update((current) => current.filter((t) => t.id !== id));
  }

  clear(): void {
    for (const timer of this.timers.values()) {
      clearTimeout(timer);
    }
    this.timers.clear();
    this.toastsSignal.set([]);
  }
}
