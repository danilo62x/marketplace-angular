import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()" [style.width]="cssWidth()" [style.height]="cssHeight()"></div>`,
})
export class SkeletonComponent {
  readonly variant = input<'line' | 'circle' | 'rect'>('line');
  readonly width = input<string | number | null>(null);
  readonly height = input<string | number | null>(null);
  readonly className = input('', { alias: 'class' });

  private base = 'animate-pulse bg-gray-200 dark:bg-gray-700';

  protected hasDims = computed(() => this.width() != null || this.height() != null);

  protected shape = computed(() =>
    this.variant() === 'circle' ? 'rounded-full' : this.variant() === 'rect' ? 'rounded-xl' : 'rounded-md'
  );

  protected defaults = computed(() =>
    this.variant() === 'circle' ? 'h-10 w-10' : this.variant() === 'rect' ? 'h-24 w-full' : 'h-3.5 w-full'
  );

  protected classes = computed(
    () => `${this.base} ${this.shape()} ${this.hasDims() ? '' : this.defaults()} ${this.className()}`
  );

  protected cssWidth = computed(() => {
    const w = this.width();
    return w == null ? null : typeof w === 'number' ? `${w}px` : w;
  });
  protected cssHeight = computed(() => {
    const h = this.height();
    return h == null ? null : typeof h === 'number' ? `${h}px` : h;
  });
}
