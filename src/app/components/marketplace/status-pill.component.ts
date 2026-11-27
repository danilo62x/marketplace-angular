import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { OrderStatus, PayoutStatus, SellerStatus } from '@app/data/types';
import { BadgeComponent } from '@app/components/ui/badge.component';

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray';
type Kind = 'order' | 'seller' | 'payout';

const ORDER_MAP: Record<OrderStatus, { color: Color; icon: string }> = {
  pago: { color: 'warning', icon: 'credit-card' },
  enviado: { color: 'brand', icon: 'truck' },
  entregue: { color: 'success', icon: 'check-circle' },
};

const SELLER_MAP: Record<SellerStatus, { color: Color; icon: string }> = {
  ativo: { color: 'success', icon: 'badge-check' },
  pendente: { color: 'warning', icon: 'clock' },
  suspenso: { color: 'error', icon: 'x' },
};

const PAYOUT_MAP: Record<PayoutStatus, { color: Color; icon: string }> = {
  pendente: { color: 'warning', icon: 'clock' },
  pago: { color: 'success', icon: 'check-circle' },
};

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="cfg().color" [icon]="cfg().icon">
      {{ 'status.' + kind() + '.' + status() | transloco }}
    </app-badge>
  `,
})
export class StatusPillComponent {
  readonly kind = input.required<Kind>();
  readonly status = input.required<OrderStatus | SellerStatus | PayoutStatus>();

  protected cfg = computed<{ color: Color; icon: string }>(() => {
    const k = this.kind();
    const s = this.status();
    if (k === 'order') return ORDER_MAP[s as OrderStatus];
    if (k === 'seller') return SELLER_MAP[s as SellerStatus];
    return PAYOUT_MAP[s as PayoutStatus];
  });
}
