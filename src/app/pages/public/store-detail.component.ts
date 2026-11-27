import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import { storeBySlug, productsByStore } from '@app/data/query';
import { ProductCardComponent } from '@app/components/marketplace/product-card.component';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { BreadcrumbComponent, type Crumb } from '@app/components/ui/breadcrumb.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-store-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    ProductCardComponent,
    RatingStarsComponent,
    BreadcrumbComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store(); as store) {
      <div>
        <div class="relative h-48 overflow-hidden bg-gray-200 dark:bg-gray-800 sm:h-64">
          <img [src]="store.banner" alt="" class="h-full w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        </div>

        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="-mt-14 flex flex-col items-start gap-4 sm:flex-row sm:items-end">
            <div class="h-28 w-28 overflow-hidden rounded-3xl border-4 bg-white shadow-theme-lg" style="border-color: var(--tx-card-bg)">
              <img [src]="store.logo" [alt]="store.name" class="h-full w-full object-cover" />
            </div>
            <div class="flex-1 pb-2">
              <h1 class="text-2xl font-bold text-heading">{{ store.name }}</h1>
              <p class="mt-0.5 text-sm text-muted">{{ store.tagline }}</p>
              <div class="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted">
                <app-rating-stars [rating]="store.rating" [count]="store.reviewsCount" [showValue]="true" [size]="15" />
                <span class="inline-flex items-center gap-1"><app-icon name="package" [size]="15" /> {{ 'store.productsCount' | transloco: { count: store.productCount } }}</span>
                <span class="inline-flex items-center gap-1"><app-icon name="map-pin" [size]="15" /> {{ store.location }}</span>
              </div>
            </div>
          </div>

          <div class="mt-6">
            <app-breadcrumb [items]="crumbs()" />
          </div>

          <p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{{ store.description }}</p>

          <h2 class="mt-10 text-xl font-bold text-heading">{{ 'store.products' | transloco }}</h2>
          @if (storeProducts().length === 0) {
            <app-empty-state icon="package" [title]="'store.noProductsTitle' | transloco" [description]="'store.noProductsDesc' | transloco" />
          } @else {
            <div class="mb-16 mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              @for (p of storeProducts(); track p.id) {
                <app-product-card [product]="p" />
              }
            </div>
          }
        </div>
      </div>
    } @else {
      <div class="mx-auto max-w-3xl px-4 py-16">
        <app-empty-state icon="store" [title]="'store.notFoundTitle' | transloco" [description]="'store.notFoundDesc' | transloco" [hasAction]="true">
          <a emptyAction routerLink="/lojas" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white">
            {{ 'store.backToStores' | transloco }}
          </a>
        </app-empty-state>
      </div>
    }
  `,
})
export class StoreDetailPageComponent {
  readonly slug = input<string>('');

  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  protected store = computed(() => storeBySlug(this.slug()));
  protected storeProducts = computed(() => {
    const s = this.store();
    return s ? productsByStore(this.shop.products(), s.id) : [];
  });

  protected crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('nav.home'), to: '/', icon: 'store' },
    { label: this.transloco.translate('stores.title'), to: '/lojas' },
    { label: this.store()?.name ?? '' },
  ]);

  constructor() {
    document.title = (this.store()?.name ?? 'Marketplace') + ' · Marketplace — Multi-loja';
  }
}
