import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { CartItem } from '@app/core/services/cart.service';
import { CartService } from '@app/core/services/cart.service';
import { productImages } from '@app/data/mock';
import { formatCurrency } from '@app/lib/format';
import { QuantityStepperComponent } from '@app/components/ui/quantity-stepper.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [RouterLink, TranslocoModule, QuantityStepperComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex gap-4 py-4">
      <a
        [routerLink]="['/produtos', item().slug]"
        class="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800"
      >
        <img [src]="image()" [alt]="item().name" loading="lazy" class="h-full w-full object-cover" />
      </a>
      <div class="flex flex-1 flex-col">
        <div class="flex items-start justify-between gap-3">
          <a [routerLink]="['/produtos', item().slug]" class="text-sm font-medium text-heading hover:text-brand-600">
            {{ item().name }}
          </a>
          <button
            type="button"
            (click)="cart.removeItem(item().id)"
            [attr.aria-label]="'cart.remove' | transloco"
            class="text-gray-400 transition hover:text-error-500"
          >
            <app-icon name="trash" [size]="18" />
          </button>
        </div>
        <p class="mt-1 text-sm font-semibold text-brand-600 dark:text-brand-400">{{ fmt(item().price) }}</p>
        <div class="mt-auto flex items-center justify-between pt-2">
          <app-quantity-stepper
            [value]="item().qty"
            (valueChange)="cart.setQty(item().id, $event)"
            [min]="1"
            [max]="item().stock"
            size="sm"
          />
          <span class="text-sm font-semibold text-heading">{{ fmt(item().price * item().qty) }}</span>
        </div>
      </div>
    </div>
  `,
})
export class CartItemComponent {
  readonly item = input.required<CartItem>();

  protected cart = inject(CartService);
  private transloco = inject(TranslocoService);

  protected image = computed(() => productImages(this.item().photo, 1)[0]);

  fmt(v: number): string {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
