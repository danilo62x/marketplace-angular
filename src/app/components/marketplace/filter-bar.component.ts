import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import type { Category, Store } from '@app/data/types';
import type { ProductFilters, ProductSort } from '@app/data/query';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-2xl border p-4">
      <div class="relative mb-4">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <app-icon name="search" [size]="18" />
        </span>
        <input
          [ngModel]="filters.query ?? ''"
          (ngModelChange)="change.emit({ query: $event })"
          [placeholder]="'catalog.searchPlaceholder' | transloco"
          class="h-11 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body focus-ring"
        />
      </div>

      <div class="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <select
          [class]="control"
          [ngModel]="filters.categoryId ?? ''"
          (ngModelChange)="change.emit({ categoryId: $event ? +$event : null })"
        >
          <option value="">{{ 'catalog.allCategories' | transloco }}</option>
          @for (c of categories; track c.id) {
            <option [value]="c.id">{{ c.name }}</option>
          }
        </select>

        <select
          [class]="control"
          [ngModel]="filters.storeId ?? ''"
          (ngModelChange)="change.emit({ storeId: $event ? +$event : null })"
        >
          <option value="">{{ 'catalog.allStores' | transloco }}</option>
          @for (s of activeStores; track s.id) {
            <option [value]="s.id">{{ s.name }}</option>
          }
        </select>

        <input
          type="number"
          [class]="control"
          [placeholder]="'catalog.minPrice' | transloco"
          [ngModel]="filters.minPrice ?? ''"
          (ngModelChange)="change.emit({ minPrice: $event !== '' && $event != null ? +$event : null })"
        />
        <input
          type="number"
          [class]="control"
          [placeholder]="'catalog.maxPrice' | transloco"
          [ngModel]="filters.maxPrice ?? ''"
          (ngModelChange)="change.emit({ maxPrice: $event !== '' && $event != null ? +$event : null })"
        />

        <select
          [class]="control"
          [ngModel]="filters.minRating ?? ''"
          (ngModelChange)="change.emit({ minRating: $event ? +$event : null })"
        >
          <option value="">{{ 'catalog.anyRating' | transloco }}</option>
          @for (r of ratingOptions; track r) {
            <option [value]="r">{{ 'catalog.ratingPlus' | transloco: { rating: r } }}</option>
          }
        </select>

        <select [class]="control" [ngModel]="sort" (ngModelChange)="sortChange.emit($event)">
          <option value="relevance">{{ 'catalog.sort.relevance' | transloco }}</option>
          <option value="price-asc">{{ 'catalog.sort.priceAsc' | transloco }}</option>
          <option value="price-desc">{{ 'catalog.sort.priceDesc' | transloco }}</option>
          <option value="rating">{{ 'catalog.sort.rating' | transloco }}</option>
          <option value="sales">{{ 'catalog.sort.sales' | transloco }}</option>
          <option value="newest">{{ 'catalog.sort.newest' | transloco }}</option>
        </select>
      </div>

      <div class="mt-3 flex justify-end">
        <button type="button" (click)="reset.emit()" class="text-xs font-medium text-muted transition hover:text-brand-600">
          {{ 'catalog.reset' | transloco }}
        </button>
      </div>
    </div>
  `,
})
export class FilterBarComponent {
  @Input({ required: true }) filters!: ProductFilters;
  @Input({ required: true }) sort!: ProductSort;
  @Input() categories: Category[] = [];
  @Input() stores: Store[] = [];

  @Output() change = new EventEmitter<Partial<ProductFilters>>();
  @Output() sortChange = new EventEmitter<ProductSort>();
  @Output() reset = new EventEmitter<void>();

  protected ratingOptions = [4, 3, 2, 1];
  protected control = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring';

  get activeStores() {
    return this.stores.filter((s) => s.status === 'ativo');
  }
}
