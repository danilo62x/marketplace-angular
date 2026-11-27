import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { filter } from 'rxjs';
import { UiService } from '@app/core/services/ui.service';
import { AuthService } from '@app/core/services/auth.service';
import { CartService } from '@app/core/services/cart.service';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { LanguageSwitcherComponent } from '@app/components/ui/language-switcher.component';

@Component({
  selector: 'app-public-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslocoModule, IconComponent, LanguageSwitcherComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="surface-header sticky top-0 z-40 border-b border-themed backdrop-blur">
      <div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <a routerLink="/" class="flex items-center gap-2.5">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">
            <app-icon name="store" [size]="18" />
          </span>
          <span class="text-lg font-bold text-heading">{{ 'brand' | transloco }}</span>
        </a>

        <nav class="ml-6 hidden items-center gap-1 lg:flex">
          @for (l of links; track l.to) {
            <a
              [routerLink]="l.to"
              routerLinkActive="text-brand-600 dark:text-brand-400"
              [routerLinkActiveOptions]="{ exact: false }"
              class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading"
            >
              {{ l.key | transloco }}
            </a>
          }
        </nav>

        <div class="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            (click)="ui.toggleDarkMode()"
            [attr.aria-label]="'common.theme' | transloco"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <app-icon [name]="ui.darkMode() ? 'sun' : 'moon'" [size]="18" />
          </button>
          <app-language-switcher />

          <a
            routerLink="/carrinho"
            [attr.aria-label]="'nav.cart' | transloco"
            class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <app-icon name="cart" [size]="18" />
            @if (cart.count() > 0) {
              <span class="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-semibold text-white">
                {{ cart.count() }}
              </span>
            }
          </a>

          @if (auth.isAuthenticated()) {
            <a routerLink="/app" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">
              {{ 'nav.dashboard' | transloco }}
            </a>
          } @else {
            <a routerLink="/login" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">
              {{ 'nav.sellerArea' | transloco }}
            </a>
          }

          <button
            type="button"
            (click)="mobileOpen.set(!mobileOpen())"
            class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden"
            aria-label="Menu"
          >
            <app-icon [name]="mobileOpen() ? 'x' : 'menu'" [size]="22" />
          </button>
        </div>
      </div>

      @if (mobileOpen()) {
        <div class="surface-card border-t border-themed lg:hidden">
          <nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">
            @for (l of links; track l.to) {
              <a [routerLink]="l.to" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ l.key | transloco }}
              </a>
            }
            <div class="mt-2 border-t border-themed pt-3">
              <a
                [routerLink]="auth.isAuthenticated() ? '/app' : '/login'"
                class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white"
              >
                {{ (auth.isAuthenticated() ? 'nav.dashboard' : 'nav.sellerArea') | transloco }}
              </a>
            </div>
          </nav>
        </div>
      }
    </header>
  `,
})
export class PublicNavbarComponent {
  protected ui = inject(UiService);
  protected auth = inject(AuthService);
  protected cart = inject(CartService);
  private router = inject(Router);

  protected mobileOpen = signal(false);

  protected links = [
    { to: '/produtos', key: 'nav.products' },
    { to: '/lojas', key: 'nav.stores' },
    { to: '/sobre', key: 'nav.about' },
  ];

  constructor() {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.mobileOpen.set(false));
  }
}
