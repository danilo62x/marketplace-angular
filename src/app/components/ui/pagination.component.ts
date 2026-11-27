import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { IconComponent } from './icon-base.component';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (pageCount() > 1) {
      <nav class="flex items-center justify-center gap-2" aria-label="Pagination">
        <button
          type="button"
          (click)="onChange.emit(currentPage() - 1)"
          [disabled]="currentPage() <= 1"
          [class]="btn + ' text-muted hover:text-heading'"
          aria-label="Previous"
        >
          <app-icon name="chevron-left" [size]="16" />
        </button>
        @for (p of pages(); track $index) {
          @if (p === '...') {
            <span class="px-1 text-muted">…</span>
          } @else {
            <button
              type="button"
              (click)="onChange.emit(p)"
              [class]="
                btn + ' ' +
                (p === currentPage() ? 'border-brand-500 bg-brand-500 text-white' : 'text-body hover:text-heading')
              "
            >
              {{ p }}
            </button>
          }
        }
        <button
          type="button"
          (click)="onChange.emit(currentPage() + 1)"
          [disabled]="currentPage() >= pageCount()"
          [class]="btn + ' text-muted hover:text-heading'"
          aria-label="Next"
        >
          <app-icon name="chevron-right" [size]="16" />
        </button>
      </nav>
    }
  `,
})
export class PaginationComponent {
  protected currentPage = signal(1);
  protected pageCount = signal(1);

  @Input() set page(v: number) {
    this.currentPage.set(v);
  }
  @Input() set totalPages(v: number) {
    this.pageCount.set(v);
  }
  @Output() onChange = new EventEmitter<number>();

  protected btn =
    'flex h-10 min-w-10 items-center justify-center rounded-lg border border-themed px-3 text-sm font-medium transition disabled:opacity-40';

  protected pages = computed<(number | '...')[]>(() => {
    const total = this.pageCount();
    const page = this.currentPage();
    const out: (number | '...')[] = [];
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= page - 1 && i <= page + 1)) {
        out.push(i);
      } else if (out[out.length - 1] !== '...') {
        out.push('...');
      }
    }
    return out;
  });
}
