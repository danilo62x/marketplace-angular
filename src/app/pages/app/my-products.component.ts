import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild, type TemplateRef } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '@app/core/services/shop.service';
import { UiService } from '@app/core/services/ui.service';
import type { Product } from '@app/data/types';
import { productImages } from '@app/data/mock';
import { categoryName } from '@app/data/query';
import { formatCurrency } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { ModalComponent } from '@app/components/ui/modal.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import {
  TextFieldComponent,
  SelectFieldComponent,
  TextAreaFieldComponent,
} from '@app/components/ui/form-field.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

// The signed-in seller owns store #1 (TechnoHub) in the demo.
const MY_STORE_ID = 1;

@Component({
  selector: 'app-my-products-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    ModalComponent,
    BadgeComponent,
    TextFieldComponent,
    SelectFieldComponent,
    TextAreaFieldComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'myProducts.title' | transloco" [subtitle]="'myProducts.subtitle' | transloco: { count: myProducts().length }" [hasAction]="true">
      <button
        pageAction
        type="button"
        (click)="openCreate()"
        class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <app-icon name="plus" [size]="18" /> {{ 'myProducts.add' | transloco }}
      </button>
    </app-page-header>

    <app-data-table [columns]="columns()" [data]="myProducts()" [pageSize]="8" />

    <ng-template #productCell let-row>
      <div class="flex items-center gap-3">
        <img [src]="img(row.photo)" alt="" class="h-10 w-10 rounded-lg object-cover" />
        <span class="font-medium text-heading">{{ row.name }}</span>
      </div>
    </ng-template>

    <ng-template #stockCell let-row>
      <app-badge [color]="row.stock === 0 ? 'error' : row.stock < 10 ? 'warning' : 'success'">{{ row.stock }}</app-badge>
    </ng-template>

    <ng-template #actionsCell let-row>
      <div class="flex justify-end gap-1">
        <button
          type="button"
          (click)="openEdit(row)"
          class="rounded-lg p-2 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
          [attr.aria-label]="'common.edit' | transloco"
        >
          <app-icon name="edit" [size]="16" />
        </button>
        <button
          type="button"
          (click)="remove(row)"
          class="rounded-lg p-2 text-muted hover:bg-error-50 hover:text-error-500 dark:hover:bg-error-500/10"
          [attr.aria-label]="'common.delete' | transloco"
        >
          <app-icon name="trash" [size]="16" />
        </button>
      </div>
    </ng-template>

    <app-modal
      [open]="modalOpen()"
      (closed)="modalOpen.set(false)"
      [title]="(editing() ? 'myProducts.editTitle' : 'myProducts.addTitle') | transloco"
      size="lg"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <app-text-field name="name" [label]="'myProducts.form.name' | transloco" />
        <app-textarea-field name="description" [label]="'myProducts.form.description' | transloco" [rows]="3" />
        <div class="grid gap-4 sm:grid-cols-2">
          <app-select-field name="categoryId" [label]="'myProducts.form.category' | transloco">
            @for (c of shop.categories(); track c.id) {
              <option [value]="c.id">{{ c.name }}</option>
            }
          </app-select-field>
          <app-text-field name="stock" [label]="'myProducts.form.stock' | transloco" type="number" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <app-text-field name="price" [label]="'myProducts.form.price' | transloco" type="number" step="0.01" />
          <app-text-field name="priceOld" [label]="'myProducts.form.priceOld' | transloco" type="number" step="0.01" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            (click)="modalOpen.set(false)"
            class="rounded-lg border border-themed px-5 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {{ 'common.cancel' | transloco }}
          </button>
          <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
            {{ 'common.save' | transloco }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class MyProductsPageComponent {
  protected shop = inject(ShopService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  protected modalOpen = signal(false);
  protected editing = signal<Product | null>(null);

  private productCell = viewChild.required<TemplateRef<{ $implicit: Product }>>('productCell');
  private stockCell = viewChild.required<TemplateRef<{ $implicit: Product }>>('stockCell');
  private actionsCell = viewChild.required<TemplateRef<{ $implicit: Product }>>('actionsCell');

  protected myProducts = computed(() => this.shop.products().filter((p) => p.storeId === MY_STORE_ID));

  protected form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    categoryId: [1, Validators.required],
    price: [0, [Validators.required, Validators.min(0.01)]],
    priceOld: [null as number | null],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  protected columns = computed<DataColumn<Product>[]>(() => [
    { key: 'name', header: this.transloco.translate('myProducts.columns.product'), cell: this.productCell() },
    {
      key: 'categoryId',
      header: this.transloco.translate('myProducts.columns.category'),
      format: (v) => categoryName(v as number),
    },
    {
      key: 'price',
      header: this.transloco.translate('myProducts.columns.price'),
      format: (v) => formatCurrency(v as number, this.transloco.getActiveLang()),
    },
    { key: 'stock', header: this.transloco.translate('myProducts.columns.stock'), cell: this.stockCell() },
    { key: 'sales', header: this.transloco.translate('myProducts.columns.sales') },
    { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
  ]);

  constructor() {
    document.title = this.transloco.translate('myProducts.title') + ' · Marketplace — Multi-loja';
  }

  img(photo: string): string {
    return productImages(photo, 1)[0];
  }

  openCreate() {
    this.editing.set(null);
    this.form.reset({
      name: '',
      description: '',
      categoryId: this.shop.categories()[0]?.id ?? 1,
      price: 0,
      priceOld: null,
      stock: 0,
    });
    this.modalOpen.set(true);
  }

  openEdit(p: Product) {
    this.editing.set(p);
    this.form.reset({
      name: p.name,
      description: p.description,
      categoryId: p.categoryId,
      price: p.price,
      priceOld: p.priceOld ?? null,
      stock: p.stock,
    });
    this.modalOpen.set(true);
  }

  remove(p: Product) {
    this.shop.removeProduct(p.id);
    this.ui.notifySuccess(this.transloco.translate('myProducts.removed'));
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const editing = this.editing();
    if (editing) {
      this.shop.updateProduct(editing.id, {
        name: v.name!,
        description: v.description ?? '',
        categoryId: Number(v.categoryId),
        price: Number(v.price),
        priceOld: v.priceOld ? Number(v.priceOld) : undefined,
        stock: Number(v.stock),
      });
      this.ui.notifySuccess(this.transloco.translate('myProducts.updated'));
    } else {
      this.shop.addProduct({
        name: v.name!,
        description: v.description ?? '',
        storeId: MY_STORE_ID,
        categoryId: Number(v.categoryId),
        price: Number(v.price),
        priceOld: v.priceOld ? Number(v.priceOld) : undefined,
        stock: Number(v.stock),
        photo: `new-${Date.now()}`,
        featured: false,
        isNew: true,
      });
      this.ui.notifySuccess(this.transloco.translate('myProducts.created'));
    }
    this.modalOpen.set(false);
  }
}
