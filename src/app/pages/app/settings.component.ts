import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { ShopService } from '@app/core/services/shop.service';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { SwitchToggleComponent } from '@app/components/ui/switch-toggle.component';
import { TextFieldComponent, TextAreaFieldComponent } from '@app/components/ui/form-field.component';

const MY_STORE_ID = 1;

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    TabsComponent,
    AvatarComponent,
    SwitchToggleComponent,
    TextFieldComponent,
    TextAreaFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'settings.title' | transloco" [subtitle]="'settings.subtitle' | transloco" />
    <div class="surface-card rounded-2xl border p-6">
      <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
        @switch (tab()) {
          @case (0) {
            <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="max-w-xl space-y-4">
              <div class="flex items-center gap-4">
                <app-avatar [name]="auth.user()?.name" size="lg" />
                <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {{ 'settings.profile.changePhoto' | transloco }}
                </button>
              </div>
              <div class="grid gap-4 sm:grid-cols-2">
                <app-text-field name="name" [label]="'settings.profile.name' | transloco" />
                <app-text-field name="email" [label]="'settings.profile.email' | transloco" type="email" />
              </div>
              <app-text-field name="role" [label]="'settings.profile.role' | transloco" />
              <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                {{ 'settings.profile.save' | transloco }}
              </button>
            </form>
          }
          @case (1) {
            <form [formGroup]="storeForm" (ngSubmit)="saveStore()" class="max-w-xl space-y-4">
              <div class="flex items-center gap-4">
                @if (myStore(); as s) { <img [src]="s.logo" alt="" class="h-16 w-16 rounded-2xl object-cover" /> }
                <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {{ 'settings.store.changeLogo' | transloco }}
                </button>
              </div>
              <app-text-field name="name" [label]="'settings.store.name' | transloco" />
              <app-text-field name="tagline" [label]="'settings.store.tagline' | transloco" />
              <app-text-field name="location" [label]="'settings.store.location' | transloco" />
              <app-textarea-field name="description" [label]="'settings.store.description' | transloco" [rows]="3" />
              <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                {{ 'common.save' | transloco }}
              </button>
            </form>
          }
          @case (2) {
            <div class="max-w-xl">
              <div class="rounded-xl border border-themed p-5">
                <p class="text-sm text-muted">{{ 'settings.commissions.currentRate' | transloco }}</p>
                <p class="mt-1 text-3xl font-bold text-brand-600 dark:text-brand-400">{{ myStore()?.commission ?? 15 }}%</p>
                <p class="mt-2 text-sm text-muted">{{ 'settings.commissions.desc' | transloco }}</p>
              </div>
              <div class="mt-4 flex items-center justify-between border-b border-themed py-4">
                <div>
                  <p class="text-sm font-medium text-heading">{{ 'settings.commissions.alerts' | transloco }}</p>
                  <p class="text-xs text-muted">{{ 'settings.commissions.alertsDesc' | transloco }}</p>
                </div>
                <app-switch-toggle [checked]="commissionAlerts()" (checkedChange)="commissionAlerts.set($event)" />
              </div>
              <div class="flex items-center justify-between py-4">
                <div>
                  <p class="text-sm font-medium text-heading">{{ 'settings.commissions.autoPayout' | transloco }}</p>
                  <p class="text-xs text-muted">{{ 'settings.commissions.autoPayoutDesc' | transloco }}</p>
                </div>
                <app-switch-toggle [checked]="autoPayout()" (checkedChange)="autoPayout.set($event)" />
              </div>
              <button type="button" (click)="notify('common.saved')" class="mt-3 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                {{ 'common.save' | transloco }}
              </button>
            </div>
          }
          @case (3) {
            <div class="max-w-xl">
              @for (k of notifKeys; track k) {
                <div class="flex items-center justify-between border-b border-themed py-4 last:border-0">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ 'settings.notifications.' + k | transloco }}</p>
                    <p class="text-xs text-muted">{{ 'settings.notifications.' + k + 'Desc' | transloco }}</p>
                  </div>
                  <app-switch-toggle [checked]="notif()[k]" (checkedChange)="setNotif(k, $event)" />
                </div>
              }
              <button type="button" (click)="notify('settings.notifications.saved')" class="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                {{ 'common.save' | transloco }}
              </button>
            </div>
          }
        }
      </app-tabs>
    </div>
  `,
})
export class SettingsPageComponent {
  protected auth = inject(AuthService);
  private ui = inject(UiService);
  private shop = inject(ShopService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  protected tab = signal(0);
  protected myStore = computed(() => this.shop.stores().find((s) => s.id === MY_STORE_ID));

  protected commissionAlerts = signal(true);
  protected autoPayout = signal(false);
  protected notifKeys: ('orders' | 'payouts' | 'reviews' | 'marketing')[] = ['orders', 'payouts', 'reviews', 'marketing'];
  protected notif = signal<Record<'orders' | 'payouts' | 'reviews' | 'marketing', boolean>>({
    orders: true,
    payouts: true,
    reviews: false,
    marketing: false,
  });

  protected profileForm = this.fb.group({
    name: [this.auth.user()?.name ?? ''],
    email: [this.auth.user()?.email ?? ''],
    role: [this.auth.user()?.role ?? ''],
  });

  protected storeForm = this.fb.group({
    name: [this.myStore()?.name ?? ''],
    tagline: [this.myStore()?.tagline ?? ''],
    location: [this.myStore()?.location ?? ''],
    description: [this.myStore()?.description ?? ''],
  });

  protected tabs = computed<TabItem[]>(() => [
    { label: this.transloco.translate('settings.tabs.profile'), icon: 'user' },
    { label: this.transloco.translate('settings.tabs.store'), icon: 'store' },
    { label: this.transloco.translate('settings.tabs.commissions'), icon: 'percent' },
    { label: this.transloco.translate('settings.tabs.notifications'), icon: 'bell' },
  ]);

  constructor() {
    document.title = this.transloco.translate('settings.title') + ' · Marketplace — Multi-loja';
  }

  setNotif(k: 'orders' | 'payouts' | 'reviews' | 'marketing', v: boolean) {
    this.notif.update((n) => ({ ...n, [k]: v }));
  }

  notify(key: string) {
    this.ui.notifySuccess(this.transloco.translate(key));
  }

  saveProfile() {
    this.auth.updateProfile(this.profileForm.getRawValue() as any);
    this.notify('settings.profile.saved');
  }

  saveStore() {
    this.notify('settings.store.saved');
  }
}
