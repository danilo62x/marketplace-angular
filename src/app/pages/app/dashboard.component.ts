import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '@app/core/services/auth.service';
import { ShopService } from '@app/core/services/shop.service';
import { computeMetrics, topStores, topProducts, payoutsBySeller, storeById } from '@app/data/query';
import { SALES_SERIES } from '@app/data/mock';
import { formatCurrency, formatCompact, formatDate } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { KpiCardComponent } from '@app/components/ui/kpi-card.component';
import { ApexChartComponent } from '@app/components/ui/apex-chart.component';
import { StatusPillComponent } from '@app/components/marketplace/status-pill.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    ApexChartComponent,
    StatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      [title]="'dashboard.title' | transloco"
      [subtitle]="'dashboard.welcome' | transloco: { name: auth.user()?.name ?? '' }"
    />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <app-kpi-card [title]="'dashboard.kpis.sales' | transloco" [value]="fmt(m().sales)" icon="dollar" accent="brand" trend="up" trendValue="14%" />
      <app-kpi-card [title]="'dashboard.kpis.commission' | transloco" [value]="fmt(m().commission)" icon="percent" accent="success" trend="up" trendValue="9%" />
      <app-kpi-card [title]="'dashboard.kpis.orders' | transloco" [value]="m().orders" icon="shopping-bag" accent="info" trend="up" trendValue="6%" />
      <app-kpi-card [title]="'dashboard.kpis.toPayout' | transloco" [value]="fmt(m().toPayout)" icon="wallet" accent="warning" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ 'dashboard.salesTitle' | transloco }}</h3>
        <div class="mt-4">
          <app-apex-chart type="area" [height]="300" [series]="salesSeries()" [options]="salesOptions()" />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ 'dashboard.topStoresTitle' | transloco }}</h3>
        <div class="mt-4">
          <app-apex-chart type="donut" [height]="300" [series]="storesDonutSeries()" [options]="storesDonutOptions()" />
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ 'dashboard.recentOrders' | transloco }}</h3>
          <a routerLink="/app/pedidos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ 'common.viewAll' | transloco }}</a>
        </div>
        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="pb-2 pr-4 font-medium">{{ 'orders.columns.id' | transloco }}</th>
                <th class="pb-2 pr-4 font-medium">{{ 'orders.columns.buyer' | transloco }}</th>
                <th class="pb-2 pr-4 font-medium">{{ 'orders.columns.status' | transloco }}</th>
                <th class="pb-2 text-right font-medium">{{ 'orders.columns.total' | transloco }}</th>
              </tr>
            </thead>
            <tbody>
              @for (o of recentOrders(); track o.id) {
                <tr class="border-b border-themed last:border-0">
                  <td class="py-3 pr-4 font-medium text-heading">{{ o.id }}</td>
                  <td class="py-3 pr-4 text-muted">{{ o.buyer }}</td>
                  <td class="py-3 pr-4"><app-status-pill kind="order" [status]="o.status" /></td>
                  <td class="py-3 text-right font-semibold text-heading">{{ fmt(o.total) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ 'dashboard.pendingPayouts' | transloco }}</h3>
          <a routerLink="/app/repasses" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ 'common.viewAll' | transloco }}</a>
        </div>
        <ul class="mt-4 divide-y divide-themed">
          @for (p of pendingPayouts(); track p.id) {
            <li class="flex items-center gap-3 py-3">
              <img [src]="storeLogo(p.storeId)" alt="" class="h-9 w-9 rounded-lg object-cover" />
              <div class="flex-1">
                <p class="text-sm font-medium text-heading">{{ storeName(p.storeId) }}</p>
                <p class="text-xs text-muted">{{ 'payouts.commission' | transloco }}: {{ fmt(p.commission) }}</p>
              </div>
              <span class="text-sm font-semibold text-warning-600">{{ fmt(p.amount) }}</span>
            </li>
          }
        </ul>
      </div>
    </div>

    <div class="mt-5 surface-card rounded-2xl border p-5">
      <h3 class="text-base font-semibold text-heading">{{ 'dashboard.topProductsTitle' | transloco }}</h3>
      <div class="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <app-apex-chart type="donut" [height]="280" [series]="productsDonutSeries()" [options]="productsDonutOptions()" />
        <ul class="space-y-3 self-center">
          @for (p of products(); track p.productId; let i = $index) {
            <li class="flex items-center gap-3">
              <span class="text-sm font-bold text-muted">{{ i + 1 }}</span>
              <span class="flex-1 truncate text-sm font-medium text-heading">{{ p.name }}</span>
              <span class="text-xs text-muted">{{ 'dashboard.unitsSold' | transloco: { count: p.units } }}</span>
              <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ compact(p.revenue) }}</span>
            </li>
          }
        </ul>
      </div>
      <p class="mt-3 text-xs text-muted">{{ 'dashboard.lastUpdated' | transloco: { date: lastUpdated() } }}</p>
    </div>
  `,
})
export class DashboardPageComponent {
  protected auth = inject(AuthService);
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  protected m = computed(() => computeMetrics(this.shop.orders(), this.shop.payouts()));
  protected stores = computed(() => topStores(this.shop.orders(), 5));
  protected products = computed(() => topProducts(this.shop.orders(), 5));
  protected recentOrders = computed(() =>
    [...this.shop.orders()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
  );
  protected pendingPayouts = computed(() =>
    payoutsBySeller(this.shop.payouts()).filter((p) => p.status === 'pendente').slice(0, 5)
  );

  protected salesSeries = computed<ApexOptions['series']>(() => [
    { name: this.transloco.translate('dashboard.salesLegend.sales'), data: SALES_SERIES.sales },
    { name: this.transloco.translate('dashboard.salesLegend.commission'), data: SALES_SERIES.commission },
  ]);

  protected salesOptions = computed<ApexOptions>(() => ({
    chart: { stacked: false },
    xaxis: { categories: SALES_SERIES.categories },
    yaxis: { labels: { formatter: (v: number) => formatCompact(v, this.transloco.getActiveLang()) } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a'],
  }));

  protected storesDonutSeries = computed(() => this.stores().map((s) => Math.round(s.revenue)));
  protected storesDonutOptions = computed<ApexOptions>(() => ({
    labels: this.stores().map((s) => s.store.name),
    legend: { position: 'bottom' },
    colors: ['#465fff', '#12b76a', '#f79009', '#f04438', '#0ba5ec'],
    dataLabels: { enabled: false },
  }));

  protected productsDonutSeries = computed(() => this.products().map((p) => Math.round(p.revenue)));
  protected productsDonutOptions = computed<ApexOptions>(() => ({
    labels: this.products().map((p) => p.name),
    legend: { position: 'bottom' },
    colors: ['#465fff', '#7592ff', '#0ba5ec', '#12b76a', '#f79009'],
    dataLabels: { enabled: false },
  }));

  protected lastUpdated = computed(() => formatDate('2025-05-30', this.transloco.getActiveLang()));

  constructor() {
    document.title = this.transloco.translate('dashboard.title') + ' · Marketplace — Multi-loja';
  }

  fmt(v: number): string {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  compact(v: number): string {
    return formatCompact(v, this.transloco.getActiveLang());
  }
  storeLogo(id: number): string | undefined {
    return storeById(id)?.logo;
  }
  storeName(id: number): string {
    return storeById(id)?.name ?? '—';
  }
}
