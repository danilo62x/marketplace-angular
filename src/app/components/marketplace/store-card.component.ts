import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import type { Store } from '@app/data/types';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-store-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, RatingStarsComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [routerLink]="['/lojas', store().slug]"
      class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md"
    >
      <div class="relative h-24 overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img [src]="store().banner" alt="" loading="lazy" class="h-full w-full object-cover" />
      </div>
      <div class="flex flex-1 flex-col px-5 pb-5">
        <div
          class="-mt-8 mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-4 bg-white shadow-theme-sm"
          style="border-color: var(--tx-card-bg)"
        >
          <img [src]="store().logo" [alt]="store().name" loading="lazy" class="h-full w-full object-cover" />
        </div>
        <h3 class="text-base font-semibold text-heading group-hover:text-brand-600">{{ store().name }}</h3>
        <p class="mt-0.5 line-clamp-1 text-xs text-muted">{{ store().tagline }}</p>
        <div class="mt-3 flex items-center gap-2">
          <app-rating-stars [rating]="store().rating" [size]="14" [showValue]="true" />
        </div>
        <div class="mt-3 flex items-center justify-between border-t border-themed pt-3 text-xs text-muted">
          <span class="inline-flex items-center gap-1">
            <app-icon name="package" [size]="14" />
            {{ 'store.productsCount' | transloco: { count: store().productCount } }}
          </span>
          <span class="inline-flex items-center gap-1">
            <app-icon name="map-pin" [size]="14" />
            {{ store().location }}
          </span>
        </div>
      </div>
    </a>
  `,
})
export class StoreCardComponent {
  readonly store = input.required<Store>();
}
