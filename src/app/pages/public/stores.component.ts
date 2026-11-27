import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import { StoreCardComponent } from '@app/components/marketplace/store-card.component';
import { BreadcrumbComponent, type Crumb } from '@app/components/ui/breadcrumb.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-stores-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, StoreCardComponent, BreadcrumbComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <app-breadcrumb [items]="crumbs()" />
      <h1 class="mt-3 text-2xl font-bold text-heading">{{ 'stores.title' | transloco }}</h1>
      <p class="mt-1 text-sm text-muted">{{ 'stores.count' | transloco: { count: filtered().length } }}</p>

      <div class="relative mt-6 max-w-md">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <app-icon name="search" [size]="18" />
        </span>
        <input
          [ngModel]="query()"
          (ngModelChange)="query.set($event)"
          [placeholder]="'stores.searchPlaceholder' | transloco"
          class="h-11 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body focus-ring"
        />
      </div>

      @if (filtered().length === 0) {
        <app-empty-state icon="store" [title]="'stores.emptyTitle' | transloco" [description]="'stores.emptyDesc' | transloco" />
      } @else {
        <div class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          @for (s of filtered(); track s.id) {
            <app-store-card [store]="s" />
          }
        </div>
      }
    </div>
  `,
})
export class StoresPageComponent {
  protected shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  protected query = signal('');

  protected crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('nav.home'), to: '/', icon: 'store' },
    { label: this.transloco.translate('stores.title') },
  ]);

  protected filtered = computed(() => {
    const active = this.shop.stores().filter((s) => s.status === 'ativo');
    const q = this.query().trim().toLowerCase();
    return q
      ? active.filter((s) => s.name.toLowerCase().includes(q) || s.tagline.toLowerCase().includes(q))
      : active;
  });

  constructor() {
    document.title = this.transloco.translate('stores.title') + ' · Marketplace — Multi-loja';
  }
}
