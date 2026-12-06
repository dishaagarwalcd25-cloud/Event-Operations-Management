import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  template: `
    <div class="animate-fade-in" aria-busy="true" aria-label="Loading content">
      @switch (variant()) {
        @case ('table') {
          <!-- Desktop table skeleton -->
          <div class="glass hidden p-4 md:block">
            <div class="table-glass-wrapper">
              <div class="border-b border-slate-700/40 bg-slate-900/60 px-4 py-3.5">
                <div class="grid gap-4" [style.grid-template-columns]="'repeat(' + columns() + ', minmax(0, 1fr))'">
                  @for (col of colIndices(); track col) {
                    <div class="skeleton-shimmer h-3.5 rounded-md"></div>
                  }
                </div>
              </div>
              <div class="divide-y divide-slate-800/60">
                @for (row of rowIndices(); track row) {
                  <div class="px-4 py-4">
                    <div
                      class="grid items-center gap-4"
                      [style.grid-template-columns]="'repeat(' + columns() + ', minmax(0, 1fr))'"
                    >
                      @for (col of colIndices(); track col) {
                        <div class="skeleton-shimmer h-4 rounded-md"></div>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Mobile card skeleton -->
          <div class="space-y-3 md:hidden">
            @for (row of rowIndices(); track row) {
              <div class="glass p-4 space-y-3">
                <div class="flex items-center justify-between gap-3">
                  <div class="skeleton-shimmer h-5 w-24 rounded-md"></div>
                  <div class="skeleton-shimmer h-5 w-20 rounded-full"></div>
                </div>
                <div class="skeleton-shimmer h-5 w-3/4 rounded-md"></div>
                <div class="grid grid-cols-2 gap-3">
                  <div class="skeleton-shimmer h-4 w-full rounded-md"></div>
                  <div class="skeleton-shimmer h-4 w-full rounded-md"></div>
                </div>
              </div>
            }
          </div>
        }

        @case ('cards') {
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            @for (row of rowIndices(); track row) {
              <div class="glass p-5 space-y-3">
                <div class="flex items-center justify-between">
                  <div class="skeleton-shimmer h-4 w-24 rounded-md"></div>
                  <div class="skeleton-shimmer h-5 w-16 rounded-full"></div>
                </div>
                <div class="skeleton-shimmer h-6 w-2/3 rounded-md"></div>
                <div class="skeleton-shimmer h-4 w-full rounded-md"></div>
              </div>
            }
          </div>
        }

        @default {
          <div class="space-y-3">
            @for (row of rowIndices(); track row) {
              <div class="glass-subtle p-4 space-y-2">
                <div class="skeleton-shimmer h-4 w-1/2 rounded-md"></div>
                <div class="skeleton-shimmer h-3.5 w-3/4 rounded-md"></div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: `
    .skeleton-shimmer {
      background: linear-gradient(
        90deg,
        rgba(30, 41, 59, 0.55) 25%,
        rgba(71, 85, 105, 0.45) 50%,
        rgba(30, 41, 59, 0.55) 75%
      );
      background-size: 200% 100%;
      animation: skeletonShimmer 1.5s infinite linear;
    }

    @keyframes skeletonShimmer {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }
  `,
})
export class LoadingSkeletonComponent {
  readonly variant = input<'table' | 'cards' | 'list'>('table');
  readonly rows = input<number>(5);
  readonly columns = input<number>(5);

  protected readonly rowIndices = computed(() =>
    Array.from({ length: Math.max(1, this.rows()) }, (_, idx) => idx),
  );
  protected readonly colIndices = computed(() =>
    Array.from({ length: Math.max(1, this.columns()) }, (_, idx) => idx),
  );
}
