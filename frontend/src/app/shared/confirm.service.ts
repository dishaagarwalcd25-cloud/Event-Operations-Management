import { DOCUMENT } from '@angular/common';
import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  EmbeddedViewRef,
  EnvironmentInjector,
  inject,
  Injectable,
  signal,
} from '@angular/core';
import { ConfirmDialogComponent } from './confirm-dialog.component';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
}

export interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  variant: 'danger' | 'primary';
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly appRef = inject(ApplicationRef);
  private readonly envInjector = inject(EnvironmentInjector);
  private readonly document = inject(DOCUMENT);

  private readonly dialogSignal = signal<ConfirmDialogState | null>(null);
  private resolver: ((confirmed: boolean) => void) | null = null;
  private hostComponentRef: ComponentRef<ConfirmDialogComponent> | null = null;

  readonly dialog = this.dialogSignal.asReadonly();

  confirm(options: ConfirmOptions): Promise<boolean> {
    if (this.resolver) {
      this.resolver(false);
      this.resolver = null;
    }

    this.ensureMounted();

    this.dialogSignal.set({
      title: options.title,
      message: options.message,
      confirmLabel: options.confirmLabel ?? 'Confirm',
      cancelLabel: options.cancelLabel ?? 'Cancel',
      variant: options.variant ?? 'primary',
    });

    this.hostComponentRef?.changeDetectorRef.detectChanges();

    return new Promise<boolean>((resolve) => {
      this.resolver = resolve;
    });
  }

  resolve(confirmed: boolean): void {
    this.dialogSignal.set(null);
    this.hostComponentRef?.changeDetectorRef.detectChanges();

    const currentResolver = this.resolver;
    this.resolver = null;
    currentResolver?.(confirmed);
  }

  private ensureMounted(): void {
    if (this.hostComponentRef) {
      return;
    }

    const ref = createComponent(ConfirmDialogComponent, {
      environmentInjector: this.envInjector,
    });
    this.appRef.attachView(ref.hostView);

    const rootNode = (ref.hostView as EmbeddedViewRef<unknown>).rootNodes[0] as HTMLElement | undefined;
    if (rootNode) {
      this.document.body.appendChild(rootNode);
    }

    this.hostComponentRef = ref;
  }
}
