import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Read-only star rating with partial-fill support, rendered as SVG. */
@Component({
  selector: 'app-rating-stars',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="'inline-flex items-center gap-1.5 ' + className()">
      <span class="relative inline-block" [style.width.px]="size() * 5" [style.height.px]="size()" aria-hidden="true">
        <span class="absolute inset-0 flex text-gray-300 dark:text-gray-600">
          @for (i of stars; track i) {
            <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none" stroke="currentColor" [attr.stroke-width]="1.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          }
        </span>
        <span class="absolute inset-0 flex overflow-hidden text-warning-400" [style.width.%]="pct()">
          @for (i of stars; track i) {
            <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" [attr.stroke-width]="0">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          }
        </span>
      </span>
      @if (showValue()) { <span class="text-sm font-medium text-heading">{{ rating().toFixed(1) }}</span> }
      @if (count() != null) { <span class="text-sm text-muted">({{ count() }})</span> }
    </span>
  `,
})
export class RatingStarsComponent {
  readonly rating = input(0);
  readonly size = input(16);
  readonly showValue = input(false);
  readonly count = input<number | null>(null);
  readonly className = input('', { alias: 'class' });

  protected stars = [0, 1, 2, 3, 4];
  protected pct = computed(() => Math.max(0, Math.min(100, (this.rating() / 5) * 100)));
}
