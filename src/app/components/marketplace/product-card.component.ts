import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Product } from '@app/data/types';
import { productImages } from '@app/data/mock';
import { storeName } from '@app/data/query';
import { formatCurrency, discountPercent } from '@app/lib/format';
import { CartService } from '@app/core/services/cart.service';
import { ShopService } from '@app/core/services/shop.service';
import { UiService } from '@app/core/services/ui.service';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, RatingStarsComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [routerLink]="['/produtos', product().slug]"
      class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md"
    >
      <div class="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          [src]="image()"
          [alt]="product().name"
          loading="lazy"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div class="absolute left-3 top-3 flex flex-col gap-1.5">
          @if (pct() > 0) {
            <span class="rounded-full bg-error-500 px-2.5 py-1 text-xs font-semibold text-white">-{{ pct() }}%</span>
          }
          @if (product().isNew) {
            <span class="rounded-full bg-success-500 px-2.5 py-1 text-xs font-semibold text-white">
              {{ 'common.new' | transloco }}
            </span>
          }
        </div>
        @if (outOfStock()) {
          <div class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60">
            <span class="rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">
              {{ 'product.outOfStock' | transloco }}
            </span>
          </div>
        } @else {
          <button
            type="button"
            (click)="quickAdd($event)"
            class="absolute inset-x-3 bottom-3 flex h-10 translate-y-2 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white opacity-0 shadow-theme-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <app-icon name="cart" [size]="16" />
            {{ 'product.addToCart' | transloco }}
          </button>
        }
      </div>
      <div class="flex flex-1 flex-col p-4">
        <span class="inline-flex items-center gap-1 text-xs font-medium text-muted">
          <app-icon name="store" [size]="13" />
          {{ storeLabel() }}
        </span>
        <h3 class="mt-1 line-clamp-2 text-sm font-semibold text-heading group-hover:text-brand-600">
          {{ product().name }}
        </h3>
        <app-rating-stars [rating]="product().rating" [count]="product().reviewsCount" [size]="14" class="mt-2" />
        <div class="mt-3 flex items-baseline gap-2">
          <span class="text-base font-bold text-heading">{{ fmt(product().price) }}</span>
          @if (product().priceOld) {
            <span class="text-xs text-muted line-through">{{ fmt(product().priceOld!) }}</span>
          }
        </div>
      </div>
    </a>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();

  private cart = inject(CartService);
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected image = computed(() => productImages(this.product().photo, 1)[0]);
  protected pct = computed(() => discountPercent(this.product().price, this.product().priceOld));
  protected outOfStock = computed(() => this.product().stock === 0);
  protected storeLabel = computed(() => storeName(this.product().storeId));

  fmt(v: number): string {
    return formatCurrency(v, this.transloco.getActiveLang());
  }

  quickAdd(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    const p = this.product();
    if (p.stock === 0) return;
    const store = this.shop.stores().find((s) => s.id === p.storeId);
    if (!store) return;
    this.cart.addItem(
      {
        productId: p.id,
        storeId: p.storeId,
        storeName: store.name,
        slug: p.slug,
        name: p.name,
        price: p.price,
        photo: p.photo,
        stock: p.stock,
      },
      1
    );
    this.ui.notifySuccess(this.transloco.translate('product.addedToCart'));
  }
}
