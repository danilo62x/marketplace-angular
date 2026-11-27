import { ChangeDetectionStrategy, Component, computed, inject, viewChild, type TemplateRef } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import type { Payout } from '@app/data/types';
import { payoutsBySeller, storeById } from '@app/data/query';
import { formatCurrency } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { KpiCardComponent } from '@app/components/ui/kpi-card.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { StatusPillComponent } from '@app/components/marketplace/status-pill.component';

@Component({
  selector: 'app-payouts-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    DataTableComponent,
    StatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'payouts.title' | transloco" [subtitle]="'payouts.subtitle' | transloco" />

    <div class="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
      <app-kpi-card [title]="'payouts.totalSales' | transloco" [value]="fmt(totalSales())" icon="dollar" accent="brand" />
      <app-kpi-card [title]="'payouts.totalCommission' | transloco" [value]="fmt(totalCommission())" icon="percent" accent="success" />
      <app-kpi-card [title]="'payouts.totalPending' | transloco" [value]="fmt(totalPending())" icon="wallet" accent="warning" />
    </div>

    <app-data-table [columns]="columns()" [data]="ranked()" [pageSize]="10" />

    <ng-template #storeCell let-row>
      <div class="flex items-center gap-3">
        <img [src]="storeLogo(row.storeId)" alt="" class="h-9 w-9 rounded-lg object-cover" />
        <span class="font-medium text-heading">{{ storeName(row.storeId) }}</span>
      </div>
    </ng-template>
    <ng-template #commissionCell let-row><span class="text-error-500">- {{ fmt(row.commission) }}</span></ng-template>
    <ng-template #amountCell let-row><span class="font-semibold text-heading">{{ fmt(row.amount) }}</span></ng-template>
    <ng-template #statusCell let-row><app-status-pill kind="payout" [status]="row.status" /></ng-template>
  `,
})
export class PayoutsPageComponent {
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  private storeCell = viewChild.required<TemplateRef<{ $implicit: Payout }>>('storeCell');
  private commissionCell = viewChild.required<TemplateRef<{ $implicit: Payout }>>('commissionCell');
  private amountCell = viewChild.required<TemplateRef<{ $implicit: Payout }>>('amountCell');
  private statusCell = viewChild.required<TemplateRef<{ $implicit: Payout }>>('statusCell');

  protected ranked = computed(() => payoutsBySeller(this.shop.payouts()));
  protected totalSales = computed(() => this.ranked().reduce((s, p) => s + p.sales, 0));
  protected totalCommission = computed(() => this.ranked().reduce((s, p) => s + p.commission, 0));
  protected totalPending = computed(() =>
    this.ranked().filter((p) => p.status === 'pendente').reduce((s, p) => s + p.amount, 0)
  );

  protected columns = computed<DataColumn<Payout>[]>(() => [
    { key: 'storeId', header: this.transloco.translate('payouts.columns.store'), cell: this.storeCell() },
    { key: 'period', header: this.transloco.translate('payouts.columns.period') },
    {
      key: 'sales',
      header: this.transloco.translate('payouts.columns.sales'),
      format: (v) => formatCurrency(v as number, this.transloco.getActiveLang()),
    },
    { key: 'commission', header: this.transloco.translate('payouts.columns.commission'), cell: this.commissionCell() },
    { key: 'amount', header: this.transloco.translate('payouts.columns.amount'), cell: this.amountCell() },
    { key: 'status', header: this.transloco.translate('payouts.columns.status'), cell: this.statusCell() },
  ]);

  constructor() {
    document.title = this.transloco.translate('payouts.title') + ' · Marketplace — Multi-loja';
  }

  fmt(v: number): string {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  storeLogo(id: number): string | undefined {
    return storeById(id)?.logo;
  }
  storeName(id: number): string {
    return storeById(id)?.name ?? '';
  }
}
