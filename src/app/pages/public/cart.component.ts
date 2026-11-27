import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { CartService } from '@app/core/services/cart.service';
import { UiService } from '@app/core/services/ui.service';
import { formatCurrency } from '@app/lib/format';
import { CartGroupComponent } from '@app/components/marketplace/cart-group.component';
import { BreadcrumbComponent, type Crumb } from '@app/components/ui/breadcrumb.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const FLAT_SHIPPING = 19.9;
const FREE_SHIPPING_THRESHOLD = 299;

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, CartGroupComponent, BreadcrumbComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (cart.groups().length === 0) {
      <div class="mx-auto max-w-3xl px-4 py-16">
        <app-empty-state icon="cart" [title]="'cart.emptyTitle' | transloco" [description]="'cart.emptyDesc' | transloco" [hasAction]="true">
          <a emptyAction routerLink="/produtos" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white">
            {{ 'cart.startShopping' | transloco }}
          </a>
        </app-empty-state>
      </div>
    } @else {
      <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <app-breadcrumb [items]="crumbs()" />
        <div class="mt-3 flex items-center justify-between">
          <h1 class="text-2xl font-bold text-heading">{{ 'cart.title' | transloco }}</h1>
          <button type="button" (click)="cart.clear()" class="text-sm font-medium text-muted transition hover:text-error-500">
            {{ 'cart.clearAll' | transloco }}
          </button>
        </div>
        <p class="mt-1 text-sm text-muted">
          {{ 'cart.summary' | transloco: { items: cart.count(), stores: cart.groups().length } }}
        </p>

        <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div class="space-y-5 lg:col-span-2">
            @for (g of cart.groups(); track g.storeId) {
              <app-cart-group [group]="g" />
            }
          </div>

          <aside class="lg:sticky lg:top-24 lg:self-start">
            <div class="surface-card rounded-2xl border p-6">
              <h2 class="text-base font-semibold text-heading">{{ 'cart.orderSummary' | transloco }}</h2>
              <dl class="mt-5 space-y-3 text-sm">
                <div class="flex justify-between">
                  <dt class="text-muted">{{ 'cart.subtotal' | transloco }}</dt>
                  <dd class="font-medium text-heading">{{ fmt(cart.subtotal()) }}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-muted">{{ 'cart.shipping' | transloco }}</dt>
                  <dd class="font-medium text-heading">{{ shipping() === 0 ? ('cart.free' | transloco) : fmt(shipping()) }}</dd>
                </div>
                <div class="flex items-center justify-between border-t border-themed pt-3 text-base">
                  <dt class="font-semibold text-heading">{{ 'cart.total' | transloco }}</dt>
                  <dd class="font-bold text-brand-600 dark:text-brand-400">{{ fmt(total()) }}</dd>
                </div>
              </dl>
              <button
                type="button"
                (click)="checkout()"
                class="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <app-icon name="credit-card" [size]="18" /> {{ 'cart.checkout' | transloco }}
              </button>
              <p class="mt-3 text-center text-xs text-muted">
                {{ 'cart.shippingNote' | transloco: { value: fmt(threshold) } }}
              </p>
            </div>
          </aside>
        </div>
      </div>
    }
  `,
})
export class CartPageComponent {
  protected cart = inject(CartService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected threshold = FREE_SHIPPING_THRESHOLD;

  protected shipping = computed(() => {
    const sub = this.cart.subtotal();
    return sub >= FREE_SHIPPING_THRESHOLD ? 0 : this.cart.groups().length * FLAT_SHIPPING;
  });
  protected total = computed(() => this.cart.subtotal() + this.shipping());

  protected crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('nav.home'), to: '/', icon: 'store' },
    { label: this.transloco.translate('cart.title') },
  ]);

  constructor() {
    document.title = this.transloco.translate('cart.title') + ' · Marketplace — Multi-loja';
  }

  fmt(v: number): string {
    return formatCurrency(v, this.transloco.getActiveLang());
  }

  checkout() {
    this.ui.notifySuccess(this.transloco.translate('cart.checkoutDemo'));
  }
}
