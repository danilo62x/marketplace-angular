import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon-base.component';

export interface Crumb {
  label: string;
  to?: string;
  icon?: string;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Breadcrumb">
      <ol class="flex flex-wrap items-center gap-1.5 text-sm">
        @for (item of items; track $index; let last = $last) {
          <li class="flex items-center gap-1.5">
            @if (item.to && !last) {
              <a
                [routerLink]="item.to"
                class="inline-flex items-center gap-1.5 text-muted transition hover:text-brand-600 dark:hover:text-brand-400"
              >
                @if (item.icon) { <app-icon [name]="item.icon" [size]="15" /> }
                {{ item.label }}
              </a>
            } @else {
              <span
                [attr.aria-current]="last ? 'page' : null"
                [class]="'inline-flex items-center gap-1.5 ' + (last ? 'font-medium text-heading' : 'text-muted')"
              >
                @if (item.icon) { <app-icon [name]="item.icon" [size]="15" /> }
                {{ item.label }}
              </span>
            }
            @if (!last) {
              <app-icon name="chevron-right" [size]="14" class="text-gray-400" />
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class BreadcrumbComponent {
  @Input({ required: true }) items: Crumb[] = [];
}
