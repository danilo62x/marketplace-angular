import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild, type TemplateRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import { UiService } from '@app/core/services/ui.service';
import type { Order, OrderStatus } from '@app/data/types';
import { filterOrders, storeName } from '@app/data/query';
import { productImages } from '@app/data/mock';
import { formatCurrency, formatDate } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { DrawerComponent } from '@app/components/ui/drawer.component';
import { StatusPillComponent } from '@app/components/marketplace/status-pill.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    DrawerComponent,
    StatusPillComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'orders.title' | transloco" [subtitle]="'orders.subtitle' | transloco: { count: filtered().length }" />

    <div class="surface-card mb-5 flex flex-wrap items-end gap-3 rounded-2xl border p-4">
      <div>
        <label class="mb-1.5 block text-xs font-medium text-muted">{{ 'orders.filterStatus' | transloco }}</label>
        <select [class]="control" [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event)">
          <option value="">{{ 'orders.allStatuses' | transloco }}</option>
          <option value="pago">{{ 'status.order.pago' | transloco }}</option>
          <option value="enviado">{{ 'status.order.enviado' | transloco }}</option>
          <option value="entregue">{{ 'status.order.entregue' | transloco }}</option>
        </select>
      </div>
      <div>
        <label class="mb-1.5 block text-xs font-medium text-muted">{{ 'orders.from' | transloco }}</label>
        <input type="date" [class]="control" [ngModel]="from()" (ngModelChange)="from.set($event)" />
      </div>
      <div>
        <label class="mb-1.5 block text-xs font-medium text-muted">{{ 'orders.to' | transloco }}</label>
        <input type="date" [class]="control" [ngModel]="to()" (ngModelChange)="to.set($event)" />
      </div>
      <button
        type="button"
        (click)="clearFilters()"
        class="h-11 rounded-lg border border-themed px-4 text-sm font-medium text-muted transition hover:text-brand-600"
      >
        {{ 'orders.clear' | transloco }}
      </button>
    </div>

    <app-data-table [columns]="columns()" [data]="filtered()" [pageSize]="10" />

    <ng-template #idCell let-row><span class="font-medium text-heading">{{ row.id }}</span></ng-template>
    <ng-template #statusCell let-row><app-status-pill kind="order" [status]="row.status" /></ng-template>
    <ng-template #actionsCell let-row>
      <button
        type="button"
        (click)="selected.set(row)"
        class="rounded-lg p-2 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
        [attr.aria-label]="'orders.view' | transloco"
      >
        <app-icon name="eye" [size]="16" />
      </button>
    </ng-template>

    <app-drawer
      [open]="selectedLive() !== null"
      (closed)="selected.set(null)"
      [title]="selectedLive() ? ('orders.detailTitle' | transloco: { id: selectedLive()!.id }) : ''"
      [subtitle]="selectedLive() ? date(selectedLive()!.date) : ''"
      width="md"
      [hasFooter]="true"
    >
      @if (selectedLive(); as o) {
        <div class="space-y-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-heading">{{ o.buyer }}</p>
              <p class="text-xs text-muted">{{ o.buyerEmail }}</p>
            </div>
            <app-status-pill kind="order" [status]="o.status" />
          </div>

          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ 'orders.items' | transloco }}</h4>
            <ul class="divide-y divide-themed">
              @for (it of o.items; track $index) {
                <li class="flex items-center gap-3 py-3">
                  <img [src]="img(it.photo)" alt="" class="h-12 w-12 rounded-lg object-cover" />
                  <div class="flex-1">
                    <p class="text-sm font-medium text-heading">{{ it.name }}</p>
                    <p class="text-xs text-muted">
                      <app-icon name="store" [size]="11" class="mr-1 inline" />
                      {{ storeNameFor(it.storeId) }} · {{ 'orders.qty' | transloco: { qty: it.qty } }}
                    </p>
                  </div>
                  <span class="text-sm font-semibold text-heading">{{ fmt(it.price * it.qty) }}</span>
                </li>
              }
            </ul>
          </div>

          <dl class="space-y-2 border-t border-themed pt-4 text-sm">
            <div class="flex justify-between"><dt class="text-muted">{{ 'orders.columns.total' | transloco }}</dt><dd class="font-medium text-heading">{{ fmt(o.total) }}</dd></div>
            <div class="flex justify-between"><dt class="text-muted">{{ 'orders.columns.commission' | transloco }}</dt><dd class="font-medium text-error-500">- {{ fmt(o.commission) }}</dd></div>
            <div class="flex justify-between border-t border-themed pt-2"><dt class="font-semibold text-heading">{{ 'orders.payout' | transloco }}</dt><dd class="font-bold text-success-600">{{ fmt(o.payout) }}</dd></div>
          </dl>
        </div>
      }

      <ng-container drawerFooter>
        @if (selectedLive(); as o) {
          @if (o.status !== 'entregue') {
            <button
              type="button"
              (click)="advance(o.id)"
              class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <app-icon name="truck" [size]="18" /> {{ 'orders.advanceStatus' | transloco }}
            </button>
          } @else {
            <p class="text-center text-sm text-success-600">{{ 'orders.completed' | transloco }}</p>
          }
        }
      </ng-container>
    </app-drawer>
  `,
})
export class OrdersPageComponent {
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected statusFilter = signal<OrderStatus | ''>('');
  protected from = signal('');
  protected to = signal('');
  protected selected = signal<Order | null>(null);

  protected control = 'h-11 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring';

  private idCell = viewChild.required<TemplateRef<{ $implicit: Order }>>('idCell');
  private statusCell = viewChild.required<TemplateRef<{ $implicit: Order }>>('statusCell');
  private actionsCell = viewChild.required<TemplateRef<{ $implicit: Order }>>('actionsCell');

  protected filtered = computed(() =>
    filterOrders(this.shop.orders(), { status: this.statusFilter(), from: this.from(), to: this.to() })
  );

  // Keep the drawer in sync after advancing status.
  protected selectedLive = computed(() => {
    const sel = this.selected();
    return sel ? this.shop.orders().find((o) => o.id === sel.id) ?? null : null;
  });

  protected columns = computed<DataColumn<Order>[]>(() => [
    { key: 'id', header: this.transloco.translate('orders.columns.id'), cell: this.idCell() },
    { key: 'buyer', header: this.transloco.translate('orders.columns.buyer') },
    {
      key: 'stores',
      header: this.transloco.translate('orders.columns.stores'),
      accessor: (o) => o.storeIds.length,
    },
    {
      key: 'date',
      header: this.transloco.translate('orders.columns.date'),
      format: (v) => formatDate(v as string, this.transloco.getActiveLang()),
    },
    {
      key: 'total',
      header: this.transloco.translate('orders.columns.total'),
      format: (v) => formatCurrency(v as number, this.transloco.getActiveLang()),
    },
    {
      key: 'commission',
      header: this.transloco.translate('orders.columns.commission'),
      format: (v) => formatCurrency(v as number, this.transloco.getActiveLang()),
    },
    { key: 'status', header: this.transloco.translate('orders.columns.status'), cell: this.statusCell() },
    { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
  ]);

  constructor() {
    document.title = this.transloco.translate('orders.title') + ' · Marketplace — Multi-loja';
  }

  fmt(v: number): string {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  date(iso: string): string {
    return formatDate(iso, this.transloco.getActiveLang());
  }
  img(photo: string): string {
    return productImages(photo, 1)[0];
  }
  storeNameFor(id: number): string {
    return storeName(id);
  }

  clearFilters() {
    this.statusFilter.set('');
    this.from.set('');
    this.to.set('');
  }

  advance(id: string) {
    this.shop.advanceOrderStatus(id);
    this.ui.notifySuccess(this.transloco.translate('orders.statusAdvanced'));
  }
}
