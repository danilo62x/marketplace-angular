import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import { CartService } from '@app/core/services/cart.service';
import { UiService } from '@app/core/services/ui.service';
import { productBySlug, relatedProducts, reviewsByProduct, storeById } from '@app/data/query';
import { productImages, REVIEW_AVATAR } from '@app/data/mock';
import { formatCurrency, formatDate, discountPercent } from '@app/lib/format';
import { ProductCardComponent } from '@app/components/marketplace/product-card.component';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { QuantityStepperComponent } from '@app/components/ui/quantity-stepper.component';
import { BreadcrumbComponent, type Crumb } from '@app/components/ui/breadcrumb.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-product-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    ProductCardComponent,
    RatingStarsComponent,
    QuantityStepperComponent,
    BreadcrumbComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (product(); as product) {
      <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <app-breadcrumb [items]="crumbs()" />

        <div class="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <div class="aspect-square overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
              <img [src]="images()[activeImg()]" [alt]="product.name" class="h-full w-full object-cover" />
            </div>
            <div class="mt-4 grid grid-cols-4 gap-3">
              @for (img of images(); track img; let i = $index) {
                <button
                  type="button"
                  (click)="activeImg.set(i)"
                  [class]="
                    'aspect-square overflow-hidden rounded-xl border-2 transition ' +
                    (i === activeImg() ? 'border-brand-500' : 'border-transparent')
                  "
                >
                  <img [src]="img" alt="" class="h-full w-full object-cover" />
                </button>
              }
            </div>
          </div>

          <div>
            @if (store(); as store) {
              <a
                [routerLink]="['/lojas', store.slug]"
                class="inline-flex items-center gap-2 rounded-full border border-themed px-3 py-1.5 text-sm font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
              >
                <img [src]="store.logo" alt="" class="h-6 w-6 rounded-full object-cover" />
                {{ store.name }}
                <app-rating-stars [rating]="store.rating" [size]="12" [showValue]="true" />
              </a>
            }
            <h1 class="mt-4 text-3xl font-bold text-heading">{{ product.name }}</h1>
            <div class="mt-3 flex items-center gap-3">
              <app-rating-stars [rating]="product.rating" [count]="product.reviewsCount" [showValue]="true" />
              <span class="text-sm text-muted">· {{ 'product.soldCount' | transloco: { count: product.sales } }}</span>
            </div>

            <div class="mt-5 flex items-baseline gap-3">
              <span class="text-3xl font-bold text-heading">{{ fmt(product.price) }}</span>
              @if (product.priceOld) {
                <span class="text-lg text-muted line-through">{{ fmt(product.priceOld) }}</span>
                <span class="rounded-full bg-error-500 px-2.5 py-1 text-xs font-semibold text-white">-{{ pct() }}%</span>
              }
            </div>

            <p class="mt-5 text-sm leading-relaxed text-muted">{{ product.description }}</p>

            <div class="mt-6 flex items-center gap-2 text-sm">
              @if (outOfStock()) {
                <span class="font-medium text-error-500">{{ 'product.outOfStock' | transloco }}</span>
              } @else {
                <span class="inline-flex items-center gap-1.5 font-medium text-success-600">
                  <app-icon name="check-circle" [size]="16" /> {{ 'product.inStock' | transloco: { count: product.stock } }}
                </span>
              }
            </div>

            <div class="mt-6 flex flex-wrap items-center gap-4">
              <app-quantity-stepper [value]="qty()" (valueChange)="qty.set($event)" [min]="1" [max]="maxQty()" />
              <button
                type="button"
                (click)="add()"
                [disabled]="outOfStock()"
                class="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
              >
                <app-icon name="cart" [size]="18" />
                {{ 'product.addToCart' | transloco }}
              </button>
            </div>

            <div class="mt-6 grid grid-cols-3 gap-3 border-t border-themed pt-6 text-center text-xs text-muted">
              <span class="flex flex-col items-center gap-1.5"><app-icon name="truck" [size]="20" class="text-brand-500" /> {{ 'product.shipFast' | transloco }}</span>
              <span class="flex flex-col items-center gap-1.5"><app-icon name="shield-check" [size]="20" class="text-brand-500" /> {{ 'product.buyerProtection' | transloco }}</span>
              <span class="flex flex-col items-center gap-1.5"><app-icon name="refresh-cw" [size]="20" class="text-brand-500" /> {{ 'product.easyReturns' | transloco }}</span>
            </div>
          </div>
        </div>

        <section class="mt-14">
          <h2 class="text-xl font-bold text-heading">{{ 'product.reviews' | transloco }} ({{ productReviews().length }})</h2>
          @if (productReviews().length === 0) {
            <p class="mt-4 text-sm text-muted">{{ 'product.noReviews' | transloco }}</p>
          } @else {
            <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              @for (r of productReviews(); track r.id) {
                <div class="surface-card rounded-2xl border p-5">
                  <div class="flex items-center gap-3">
                    <img [src]="avatar(r.id)" alt="" class="h-10 w-10 rounded-full object-cover" />
                    <div>
                      <p class="text-sm font-medium text-heading">{{ r.author }}</p>
                      <app-rating-stars [rating]="r.rating" [size]="13" />
                    </div>
                    <span class="ml-auto text-xs text-muted">{{ date(r.date) }}</span>
                  </div>
                  <p class="mt-3 text-sm text-body">{{ r.comment }}</p>
                  @if (r.reply) {
                    <div class="mt-3 rounded-xl bg-brand-50 p-3 text-xs text-body dark:bg-brand-500/10">
                      <p class="font-medium text-brand-600 dark:text-brand-400">{{ 'product.sellerReply' | transloco }}</p>
                      <p class="mt-1">{{ r.reply }}</p>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </section>

        @if (related().length > 0) {
          <section class="mt-14">
            <h2 class="text-xl font-bold text-heading">{{ 'product.related' | transloco }}</h2>
            <div class="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              @for (p of related(); track p.id) {
                <app-product-card [product]="p" />
              }
            </div>
          </section>
        }
      </div>
    } @else {
      <div class="mx-auto max-w-3xl px-4 py-16">
        <app-empty-state icon="package" [title]="'product.notFoundTitle' | transloco" [description]="'product.notFoundDesc' | transloco" [hasAction]="true">
          <a emptyAction routerLink="/produtos" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white">
            {{ 'product.backToCatalog' | transloco }}
          </a>
        </app-empty-state>
      </div>
    }
  `,
})
export class ProductDetailPageComponent {
  readonly slug = input<string>('');

  private shop = inject(ShopService);
  private cart = inject(CartService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected qty = signal(1);
  protected activeImg = signal(0);

  protected product = computed(() => productBySlug(this.shop.products(), this.slug()));
  protected store = computed(() => {
    const p = this.product();
    return p ? storeById(p.storeId) : undefined;
  });
  protected images = computed(() => {
    const p = this.product();
    return p ? productImages(p.photo, 4) : [];
  });
  protected related = computed(() => {
    const p = this.product();
    return p ? relatedProducts(this.shop.products(), p, 4) : [];
  });
  protected productReviews = computed(() => {
    const p = this.product();
    return p ? reviewsByProduct(this.shop.reviews(), p.id) : [];
  });
  protected pct = computed(() => {
    const p = this.product();
    return p ? discountPercent(p.price, p.priceOld) : 0;
  });
  protected outOfStock = computed(() => (this.product()?.stock ?? 0) === 0);
  protected maxQty = computed(() => Math.max(1, this.product()?.stock ?? 1));

  protected crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('nav.home'), to: '/', icon: 'store' },
    { label: this.transloco.translate('catalog.title'), to: '/produtos' },
    { label: this.product()?.name ?? '' },
  ]);

  constructor() {
    const p = this.product();
    document.title = (p?.name ?? 'Marketplace') + ' · Marketplace — Multi-loja';
  }

  fmt(v: number): string {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  date(iso: string): string {
    return formatDate(iso, this.transloco.getActiveLang());
  }
  avatar(id: number): string {
    return REVIEW_AVATAR(String(id));
  }

  add() {
    const product = this.product();
    const store = this.store();
    if (!product || !store || this.outOfStock()) return;
    this.cart.addItem(
      {
        productId: product.id,
        storeId: product.storeId,
        storeName: store.name,
        slug: product.slug,
        name: product.name,
        price: product.price,
        photo: product.photo,
        stock: product.stock,
      },
      this.qty()
    );
    this.ui.notifySuccess(this.transloco.translate('product.addedToCart'));
  }
}
