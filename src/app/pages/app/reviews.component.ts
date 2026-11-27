import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import { UiService } from '@app/core/services/ui.service';
import type { Review } from '@app/data/types';
import { storeName } from '@app/data/query';
import { productImages, REVIEW_AVATAR } from '@app/data/mock';
import { formatDate } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { ModalComponent } from '@app/components/ui/modal.component';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-reviews-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    ModalComponent,
    RatingStarsComponent,
    BadgeComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'reviews.title' | transloco" [subtitle]="'reviews.subtitle' | transloco: { count: shop.reviews().length }" [hasAction]="true">
      <div pageAction class="flex gap-1 rounded-lg border border-themed p-1">
        @for (f of filters; track f) {
          <button
            type="button"
            (click)="filter.set(f)"
            [class]="
              'rounded-md px-3 py-1.5 text-sm font-medium transition ' +
              (filter() === f ? 'bg-brand-500 text-white' : 'text-muted hover:text-body')
            "
          >
            {{ 'reviews.filter.' + f | transloco }}
          </button>
        }
      </div>
    </app-page-header>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      @for (r of list(); track r.id) {
        <div class="surface-card rounded-2xl border p-5">
          <div class="flex items-start gap-3">
            <img [src]="avatar(r.id)" alt="" class="h-10 w-10 rounded-full object-cover" />
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <p class="text-sm font-medium text-heading">{{ r.author }}</p>
                <span class="text-xs text-muted">{{ date(r.date) }}</span>
              </div>
              <app-rating-stars [rating]="r.rating" [size]="13" class="mt-0.5" />
            </div>
          </div>

          <div class="mt-3 flex items-center gap-2">
            <img [src]="productImg(r.productId)" alt="" class="h-8 w-8 rounded-lg object-cover" />
            <span class="text-xs text-muted">
              {{ productName(r.productId) }} · <app-icon name="store" [size]="11" class="inline" /> {{ storeNameFor(r.storeId) }}
            </span>
          </div>

          <p class="mt-3 text-sm text-body">{{ r.comment }}</p>

          @if (r.reply) {
            <div class="mt-3 rounded-xl bg-brand-50 p-3 text-xs text-body dark:bg-brand-500/10">
              <p class="font-medium text-brand-600 dark:text-brand-400">{{ 'reviews.yourReply' | transloco }}</p>
              <p class="mt-1">{{ r.reply }}</p>
            </div>
          } @else {
            <div class="mt-3 flex items-center justify-between">
              <app-badge color="warning">{{ 'reviews.awaitingReply' | transloco }}</app-badge>
              <button
                type="button"
                (click)="openReply(r)"
                class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                <app-icon name="message-circle" [size]="15" /> {{ 'reviews.reply' | transloco }}
              </button>
            </div>
          }
        </div>
      }
    </div>

    <app-modal [open]="replyTo() !== null" (closed)="replyTo.set(null)" [title]="'reviews.replyTitle' | transloco" size="md" [hasFooter]="true">
      @if (replyTo(); as r) {
        <div class="space-y-3">
          <div class="rounded-xl bg-gray-50 p-3 text-sm dark:bg-white/5">
            <app-rating-stars [rating]="r.rating" [size]="13" />
            <p class="mt-1 text-body">{{ r.comment }}</p>
          </div>
          <textarea
            [ngModel]="replyText()"
            (ngModelChange)="replyText.set($event)"
            rows="4"
            [placeholder]="'reviews.replyPlaceholder' | transloco"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
          ></textarea>
        </div>
      }

      <ng-container modalFooter>
        <button
          type="button"
          (click)="replyTo.set(null)"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ 'common.cancel' | transloco }}
        </button>
        <button type="button" (click)="sendReply()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          {{ 'reviews.send' | transloco }}
        </button>
      </ng-container>
    </app-modal>
  `,
})
export class ReviewsPageComponent {
  protected shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected filters: ('all' | 'pending')[] = ['all', 'pending'];
  protected filter = signal<'all' | 'pending'>('all');
  protected replyTo = signal<Review | null>(null);
  protected replyText = signal('');

  protected list = computed(() =>
    this.filter() === 'pending' ? this.shop.reviews().filter((r) => !r.reply) : this.shop.reviews()
  );

  constructor() {
    document.title = this.transloco.translate('reviews.title') + ' · Marketplace — Multi-loja';
  }

  avatar(id: number): string {
    return REVIEW_AVATAR(String(id));
  }
  date(iso: string): string {
    return formatDate(iso, this.transloco.getActiveLang());
  }
  productName(id: number): string {
    return this.shop.products().find((p) => p.id === id)?.name ?? '—';
  }
  productImg(id: number): string {
    return productImages(this.shop.products().find((p) => p.id === id)?.photo ?? 'x', 1)[0];
  }
  storeNameFor(id: number): string {
    return storeName(id);
  }

  openReply(r: Review) {
    this.replyTo.set(r);
    this.replyText.set('');
  }

  sendReply() {
    const r = this.replyTo();
    const text = this.replyText().trim();
    if (r && text) {
      this.shop.replyReview(r.id, text);
      this.ui.notifySuccess(this.transloco.translate('reviews.replySent'));
    }
    this.replyTo.set(null);
  }
}
