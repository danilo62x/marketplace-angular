import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="text-center">
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
          <app-icon name="store" [size]="14" /> {{ 'about.badge' | transloco }}
        </span>
        <h1 class="mt-5 text-4xl font-bold text-heading">{{ 'about.title' | transloco }}</h1>
        <p class="mx-auto mt-4 max-w-2xl text-base text-muted">{{ 'about.intro' | transloco }}</p>
      </div>

      <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        @for (s of stats; track s.key) {
          <div class="surface-card rounded-2xl border p-6 text-center">
            <p class="text-3xl font-bold text-brand-600 dark:text-brand-400">{{ s.value }}</p>
            <p class="mt-1 text-sm text-muted">{{ 'about.stats.' + s.key | transloco }}</p>
          </div>
        }
      </div>

      <div class="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
        @for (v of values; track v.key) {
          <div class="surface-card flex gap-4 rounded-2xl border p-6">
            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="v.icon" [size]="22" />
            </span>
            <div>
              <h3 class="text-base font-semibold text-heading">{{ 'about.values.' + v.key + '.title' | transloco }}</h3>
              <p class="mt-1 text-sm text-muted">{{ 'about.values.' + v.key + '.desc' | transloco }}</p>
            </div>
          </div>
        }
      </div>

      <div class="mt-12 overflow-hidden rounded-3xl bg-brand-500 px-8 py-10 text-center text-white">
        <h2 class="text-2xl font-bold">{{ 'about.ctaTitle' | transloco }}</h2>
        <p class="mx-auto mt-2 max-w-lg text-sm text-white/80">{{ 'about.ctaSubtitle' | transloco }}</p>
        <a routerLink="/registro" class="mt-5 inline-flex h-11 items-center rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-white/90">
          {{ 'about.ctaButton' | transloco }}
        </a>
      </div>
    </div>
  `,
})
export class AboutPageComponent {
  private transloco = inject(TranslocoService);

  protected stats = [
    { value: '+850', key: 'stores' },
    { value: '+120k', key: 'products' },
    { value: '+2M', key: 'customers' },
    { value: '4.8★', key: 'rating' },
  ];

  protected values = [
    { icon: 'store', key: 'multistore' },
    { icon: 'shield-check', key: 'secure' },
    { icon: 'truck', key: 'fast' },
    { icon: 'wallet', key: 'fair' },
  ];

  constructor() {
    document.title = this.transloco.translate('about.title') + ' · Marketplace — Multi-loja';
  }
}
