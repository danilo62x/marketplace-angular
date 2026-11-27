import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import {
  filterProducts,
  sortProducts,
  paginate,
  totalPages,
  type ProductFilters,
  type ProductSort,
} from '@app/data/query';
import { ProductCardComponent } from '@app/components/marketplace/product-card.component';
import { FilterBarComponent } from '@app/components/marketplace/filter-bar.component';
import { PaginationComponent } from '@app/components/ui/pagination.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { BreadcrumbComponent, type Crumb } from '@app/components/ui/breadcrumb.component';

const PAGE_SIZE = 12;

const EMPTY: ProductFilters = {
  query: '',
  categoryId: null,
  storeId: null,
  minPrice: null,
  maxPrice: null,
  minRating: null,
};

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [
    TranslocoModule,
    ProductCardComponent,
    FilterBarComponent,
    PaginationComponent,
    EmptyStateComponent,
    BreadcrumbComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <app-breadcrumb [items]="crumbs()" />
      <h1 class="mt-3 text-2xl font-bold text-heading">{{ 'catalog.title' | transloco }}</h1>
      <p class="mt-1 text-sm text-muted">{{ 'catalog.count' | transloco: { count: result().length } }}</p>

      <div class="mt-6">
        <app-filter-bar
          [filters]="filters()"
          [sort]="sort()"
          [categories]="shop.categories()"
          [stores]="shop.stores()"
          (change)="patch($event)"
          (sortChange)="onSort($event)"
          (reset)="onReset()"
        />
      </div>

      @if (pageItems().length === 0) {
        <app-empty-state
          icon="search"
          [title]="'catalog.emptyTitle' | transloco"
          [description]="'catalog.emptyDesc' | transloco"
        />
      } @else {
        <div class="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          @for (p of pageItems(); track p.id) {
            <app-product-card [product]="p" />
          }
        </div>
        <div class="mt-10">
          <app-pagination [page]="current()" [totalPages]="pages()" (onChange)="page.set($event)" />
        </div>
      }
    </div>
  `,
})
export class ProductsPageComponent {
  protected shop = inject(ShopService);
  private route = inject(ActivatedRoute);
  private transloco = inject(TranslocoService);

  protected filters = signal<ProductFilters>({ ...EMPTY });
  protected sort = signal<ProductSort>('relevance');
  protected page = signal(1);

  private queryCategoria = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  protected crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('nav.home'), to: '/', icon: 'store' },
    { label: this.transloco.translate('catalog.title') },
  ]);

  protected result = computed(() => {
    const filtered = filterProducts(this.shop.products(), this.filters());
    return sortProducts(filtered, this.sort());
  });

  protected pages = computed(() => totalPages(this.result().length, PAGE_SIZE));
  protected current = computed(() => Math.min(this.page(), this.pages()));
  protected pageItems = computed(() => paginate(this.result(), this.current(), PAGE_SIZE));

  constructor() {
    document.title = this.transloco.translate('catalog.title') + ' · Marketplace — Multi-loja';
    // Pre-select category from the ?categoria= query (e.g. from the home page).
    const slug = this.queryCategoria().get('categoria');
    if (slug) {
      const cat = this.shop.categories().find((c) => c.slug === slug);
      if (cat) this.filters.update((f) => ({ ...f, categoryId: cat.id }));
    }
  }

  patch(p: Partial<ProductFilters>) {
    this.filters.update((f) => ({ ...f, ...p }));
    this.page.set(1);
  }

  onSort(s: ProductSort) {
    this.sort.set(s);
    this.page.set(1);
  }

  onReset() {
    this.filters.set({ ...EMPTY });
    this.sort.set('relevance');
    this.page.set(1);
  }
}
