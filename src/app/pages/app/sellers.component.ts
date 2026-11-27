import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild, type TemplateRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import { UiService } from '@app/core/services/ui.service';
import type { Store } from '@app/data/types';
import { formatDate } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { ModalComponent } from '@app/components/ui/modal.component';
import { StatusPillComponent } from '@app/components/marketplace/status-pill.component';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-sellers-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    ModalComponent,
    StatusPillComponent,
    RatingStarsComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'sellers.title' | transloco" [subtitle]="'sellers.subtitle' | transloco: { count: shop.stores().length }" />
    <app-data-table [columns]="columns()" [data]="shop.stores()" [pageSize]="10" />

    <ng-template #storeCell let-row>
      <div class="flex items-center gap-3">
        <img [src]="row.logo" alt="" class="h-10 w-10 rounded-lg object-cover" />
        <div>
          <p class="font-medium text-heading">{{ row.name }}</p>
          <p class="text-xs text-muted">{{ row.owner }}</p>
        </div>
      </div>
    </ng-template>
    <ng-template #ratingCell let-row><app-rating-stars [rating]="row.rating" [size]="13" [showValue]="true" /></ng-template>
    <ng-template #statusCell let-row><app-status-pill kind="seller" [status]="row.status" /></ng-template>
    <ng-template #actionsCell let-row>
      <div class="flex justify-end gap-1">
        @if (row.status !== 'ativo') {
          <button
            type="button"
            (click)="approve(row)"
            class="rounded-lg p-2 text-muted hover:bg-success-50 hover:text-success-600 dark:hover:bg-success-500/10"
            [title]="'sellers.approve' | transloco"
          >
            <app-icon name="badge-check" [size]="16" />
          </button>
        }
        @if (row.status !== 'suspenso') {
          <button
            type="button"
            (click)="suspend(row)"
            class="rounded-lg p-2 text-muted hover:bg-error-50 hover:text-error-500 dark:hover:bg-error-500/10"
            [title]="'sellers.suspend' | transloco"
          >
            <app-icon name="x" [size]="16" />
          </button>
        }
        <button
          type="button"
          (click)="openCommission(row)"
          class="rounded-lg p-2 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
          [title]="'sellers.setCommission' | transloco"
        >
          <app-icon name="percent" [size]="16" />
        </button>
      </div>
    </ng-template>

    <app-modal
      [open]="commissionStore() !== null"
      (closed)="commissionStore.set(null)"
      [title]="'sellers.commissionTitle' | transloco: { name: commissionStore()?.name ?? '' }"
      size="sm"
      [hasFooter]="true"
    >
      <label class="block text-sm font-medium text-heading">{{ 'sellers.commissionLabel' | transloco }}</label>
      <div class="mt-2 flex items-center gap-3">
        <input type="range" min="0" max="30" [ngModel]="commissionValue()" (ngModelChange)="commissionValue.set(+$event)" class="flex-1 accent-brand-500" />
        <span class="w-14 rounded-lg border border-themed px-2 py-1.5 text-center text-sm font-semibold text-heading">{{ commissionValue() }}%</span>
      </div>

      <ng-container modalFooter>
        <button
          type="button"
          (click)="commissionStore.set(null)"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ 'common.cancel' | transloco }}
        </button>
        <button type="button" (click)="saveCommission()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          {{ 'common.save' | transloco }}
        </button>
      </ng-container>
    </app-modal>
  `,
})
export class SellersPageComponent {
  protected shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected commissionStore = signal<Store | null>(null);
  protected commissionValue = signal(15);

  private storeCell = viewChild.required<TemplateRef<{ $implicit: Store }>>('storeCell');
  private ratingCell = viewChild.required<TemplateRef<{ $implicit: Store }>>('ratingCell');
  private statusCell = viewChild.required<TemplateRef<{ $implicit: Store }>>('statusCell');
  private actionsCell = viewChild.required<TemplateRef<{ $implicit: Store }>>('actionsCell');

  protected columns = computed<DataColumn<Store>[]>(() => [
    { key: 'name', header: this.transloco.translate('sellers.columns.store'), cell: this.storeCell() },
    { key: 'productCount', header: this.transloco.translate('sellers.columns.products') },
    { key: 'rating', header: this.transloco.translate('sellers.columns.rating'), cell: this.ratingCell() },
    { key: 'commission', header: this.transloco.translate('sellers.columns.commission'), format: (v) => `${v}%` },
    { key: 'status', header: this.transloco.translate('sellers.columns.status'), cell: this.statusCell() },
    {
      key: 'joinedAt',
      header: this.transloco.translate('sellers.columns.joined'),
      format: (v) => formatDate(v as string, this.transloco.getActiveLang()),
    },
    { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
  ]);

  constructor() {
    document.title = this.transloco.translate('sellers.title') + ' · Marketplace — Multi-loja';
  }

  approve(s: Store) {
    this.shop.approveSeller(s.id);
    this.ui.notifySuccess(this.transloco.translate('sellers.approved', { name: s.name }));
  }

  suspend(s: Store) {
    this.shop.suspendSeller(s.id);
    this.ui.notifySuccess(this.transloco.translate('sellers.suspended', { name: s.name }));
  }

  openCommission(s: Store) {
    this.commissionStore.set(s);
    this.commissionValue.set(s.commission);
  }

  saveCommission() {
    const s = this.commissionStore();
    if (s) {
      this.shop.setCommission(s.id, this.commissionValue());
      this.ui.notifySuccess(this.transloco.translate('sellers.commissionSaved'));
    }
    this.commissionStore.set(null);
  }
}
