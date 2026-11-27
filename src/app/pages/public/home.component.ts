import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import { featuredProducts, featuredStores } from '@app/data/query';
import { ProductCardComponent } from '@app/components/marketplace/product-card.component';
import { StoreCardComponent } from '@app/components/marketplace/store-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, ProductCardComponent, StoreCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <section class="relative overflow-hidden border-b border-themed bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900">
        <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">
              <app-icon name="store" [size]="14" /> {{ 'home.badge' | transloco }}
            </span>
            <h1 class="mt-5 text-4xl font-bold leading-tight text-heading sm:text-5xl">{{ 'home.heroTitle' | transloco }}</h1>
            <p class="mt-4 max-w-md text-base text-muted">{{ 'home.heroSubtitle' | transloco }}</p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/produtos" class="flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                <app-icon name="shopping-bag" [size]="18" /> {{ 'home.shopNow' | transloco }}
              </a>
              <a routerLink="/lojas" class="flex h-12 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-white/60 dark:hover:bg-gray-800">
                <app-icon name="store" [size]="18" /> {{ 'home.exploreStores' | transloco }}
              </a>
            </div>
          </div>
          <div class="hidden lg:block">
            <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=720&h=520&fit=crop&q=70&auto=format" alt="" class="w-full rounded-3xl object-cover shadow-theme-xl" />
          </div>
        </div>
      </section>

      <div class="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
        <section>
          <h2 class="text-2xl font-bold text-heading">{{ 'home.categories' | transloco }}</h2>
          <div class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            @for (c of categories(); track c.id) {
              <a
                [routerLink]="['/produtos']"
                [queryParams]="{ categoria: c.slug }"
                class="surface-card flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition hover:shadow-theme-md"
              >
                <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <app-icon [name]="c.icon" [size]="22" />
                </span>
                <span class="text-sm font-medium text-heading">{{ c.name }}</span>
              </a>
            }
          </div>
        </section>

        <section>
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold text-heading">{{ 'home.featured' | transloco }}</h2>
            <a routerLink="/produtos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ 'common.viewAll' | transloco }}</a>
          </div>
          <div class="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            @for (p of featured(); track p.id) {
              <app-product-card [product]="p" />
            }
          </div>
        </section>

        <section>
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold text-heading">{{ 'home.topStores' | transloco }}</h2>
            <a routerLink="/lojas" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ 'common.viewAll' | transloco }}</a>
          </div>
          <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            @for (s of stores(); track s.id) {
              <app-store-card [store]="s" />
            }
          </div>
        </section>

        <section class="overflow-hidden rounded-3xl bg-brand-500 px-8 py-12 text-center text-white sm:px-16">
          <h2 class="text-3xl font-bold">{{ 'home.ctaTitle' | transloco }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-sm text-white/80">{{ 'home.ctaSubtitle' | transloco }}</p>
          <a routerLink="/registro" class="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-white/90">
            <app-icon name="badge-check" [size]="18" /> {{ 'home.ctaButton' | transloco }}
          </a>
        </section>
      </div>
    </div>
  `,
})
export class HomePageComponent {
  private shop = inject(ShopService);

  protected categories = this.shop.categories;
  protected featured = computed(() => featuredProducts(this.shop.products(), 8));
  protected stores = computed(() => featuredStores(6));

  constructor() {
    document.title = 'Marketplace — Multi-loja';
  }
}
