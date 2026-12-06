import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { ToastContainerComponent } from './shared';

interface NavItem {
  label: string;
  route: string;
  iconPaths: string[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly mobileMenuOpen = signal(false);
  protected readonly currentPageTitle = signal('Dashboard');

  protected readonly navItems: readonly NavItem[] = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      iconPaths: ['M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z'],
    },
    {
      label: 'Events',
      route: '/events',
      iconPaths: [
        'M8 2v3m8-3v3M3 9h18',
        'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
      ],
    },
    {
      label: 'Venues',
      route: '/venues',
      iconPaths: [
        'M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z',
        'M12 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
      ],
    },
    {
      label: 'Speakers',
      route: '/speakers',
      iconPaths: [
        'M12 14a4 4 0 0 0 4-4V6a4 4 0 1 0-8 0v4a4 4 0 0 0 4 4Z',
        'M19 10a7 7 0 0 1-14 0m7 7v4m-4 0h8',
      ],
    },
    {
      label: 'Sessions',
      route: '/sessions',
      iconPaths: ['M12 6v6l4 2', 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z'],
    },
    {
      label: 'Registrations',
      route: '/registrations',
      iconPaths: [
        'M15 5v2m0 4v2m0 4v2',
        'M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 1 2-2Z',
      ],
    },
  ];

  constructor() {
    this.updateTitleFromRoute();

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.updateTitleFromRoute();
        this.mobileMenuOpen.set(false);
      });
  }

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  private updateTitleFromRoute(): void {
    let route = this.activatedRoute;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const routeTitle = route.snapshot.data['title'];
    if (typeof routeTitle === 'string' && routeTitle.length > 0) {
      this.currentPageTitle.set(routeTitle);
    }
  }
}
