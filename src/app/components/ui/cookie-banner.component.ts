import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from './icon-base.component';

@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (ui.showCookieBanner()) {
      <div class="fixed inset-x-0 bottom-0 z-[90] p-4">
        <div class="surface-card mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border p-5 shadow-theme-xl sm:flex-row sm:items-center">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <app-icon name="cookie" [size]="22" />
          </span>
          <div class="flex-1">
            <p class="text-sm font-semibold text-heading">{{ 'cookie.title' | transloco }}</p>
            <p class="mt-0.5 text-xs text-muted">
              {{ 'cookie.desc' | transloco }}
              <a href="#" class="font-medium text-brand-500 hover:text-brand-600">{{ 'cookie.policy' | transloco }}</a>
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <button
              type="button"
              (click)="ui.declineCookies()"
              class="focus-ring rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {{ 'cookie.decline' | transloco }}
            </button>
            <button
              type="button"
              (click)="ui.acceptCookies()"
              class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {{ 'cookie.accept' | transloco }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class CookieBannerComponent implements OnInit {
  protected ui = inject(UiService);

  ngOnInit() {
    if (!this.ui.cookiesAccepted()) {
      setTimeout(() => this.ui.openCookieBanner(), 800);
    }
  }
}
