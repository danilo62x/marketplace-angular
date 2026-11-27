import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { CartStoreGroup } from '@app/core/services/cart.service';
import { CartService } from '@app/core/services/cart.service';
import { ShopService } from '@app/core/services/shop.service';
import { formatCurrency } from '@app/lib/format';
import { CartItemComponent } from './cart-item.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

/** A cart section for a single store: its items + a per-store subtotal. */
@Component({
  selector: 'app-cart-group',
  standalone: true,
  imports: [RouterLink, TranslocoModule, CartItemComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card overflow-hidden rounded-2xl border">
      <div class="flex items-center justify-between border-b border-themed bg-gray-50 px-5 py-3 dark:bg-white/5">
        <a
          [routerLink]="store() ? ['/lojas', store()!.slug] : ['/carrinho']"
          class="inline-flex items-center gap-2 text-sm font-semibold text-heading hover:text-brand-600"
        >
          <span class="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            @if (store()) {
              <img [src]="store()!.logo" alt="" class="h-full w-full object-cover" />
            } @else {
              <app-icon name="store" [size]="16" />
            }
          </span>
          {{ group().storeName }}
        </a>
        <button
          type="button"
          (click)="cart.clearStore(group().storeId)"
          class="text-xs font-medium text-muted transition hover:text-error-500"
        >
          {{ 'cart.removeStore' | transloco }}
        </button>
      </div>

      <div class="divide-y divide-themed px-5">
        @for (item of group().items; track item.id) {
          <app-cart-item [item]="item" />
        }
      </div>

      <div class="flex items-center justify-between border-t border-themed px-5 py-3 text-sm">
        <span class="text-muted">{{ 'cart.storeSubtotal' | transloco: { count: group().count } }}</span>
        <span class="font-semibold text-heading">{{ fmt(group().subtotal) }}</span>
      </div>
    </div>
  `,
})
export class CartGroupComponent {
  readonly group = input.required<CartStoreGroup>();

  protected cart = inject(CartService);
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  protected store = computed(() => this.shop.stores().find((s) => s.id === this.group().storeId));

  fmt(v: number): string {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
