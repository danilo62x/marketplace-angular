import { ChangeDetectionStrategy, Component, Directive, Input, inject } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule, type AbstractControl } from '@angular/forms';

const BASE_CONTROL =
  'focus-ring w-full rounded-lg border bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted disabled:opacity-50';

function fieldClasses(hasError: boolean) {
  return `${BASE_CONTROL} ${hasError ? 'border-error-500' : 'border-themed'}`;
}

/**
 * Reactive-Forms field wrappers mirroring the React FormikField family.
 * Each binds via `formControlName` to the parent FormGroup, shows a label,
 * a hint and a validation error once the control is touched.
 */
@Directive()
abstract class FieldBase {
  @Input() label?: string;
  @Input({ required: true }) name!: string;
  @Input() hint?: string;

  private parent = inject(FormGroupDirective, { optional: true });

  protected control(): AbstractControl | null {
    return this.parent?.form.get(this.name) ?? null;
  }

  protected get id(): string {
    return `f-${this.name}`;
  }

  protected get hasError(): boolean {
    const c = this.control();
    return !!(c && c.invalid && (c.touched || c.dirty));
  }

  protected get errorText(): string | null {
    const c = this.control();
    if (!c || !this.hasError) return null;
    const errs = c.errors ?? {};
    return (errs['message'] as string) ?? Object.values(errs)[0]?.toString() ?? 'Inválido';
  }

  protected fieldClasses(): string {
    return fieldClasses(this.hasError);
  }
}

@Component({
  selector: 'app-text-field',
  standalone: true,
  imports: [ReactiveFormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-1.5">
      @if (label) { <label [attr.for]="id" class="block text-sm font-medium text-heading">{{ label }}</label> }
      <input
        [id]="id"
        [type]="type"
        [step]="step"
        [placeholder]="placeholder"
        [formControlName]="name"
        [class]="fieldClasses()"
      />
      @if (hasError) {
        <p class="text-xs text-error-500">{{ errorText }}</p>
      } @else if (hint) {
        <p class="text-xs text-muted">{{ hint }}</p>
      }
    </div>
  `,
})
export class TextFieldComponent extends FieldBase {
  @Input() type = 'text';
  @Input() step?: string;
  @Input() placeholder = '';
}

@Component({
  selector: 'app-select-field',
  standalone: true,
  imports: [ReactiveFormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-1.5">
      @if (label) { <label [attr.for]="id" class="block text-sm font-medium text-heading">{{ label }}</label> }
      <select [id]="id" [formControlName]="name" [class]="fieldClasses()">
        <ng-content />
      </select>
      @if (hasError) {
        <p class="text-xs text-error-500">{{ errorText }}</p>
      } @else if (hint) {
        <p class="text-xs text-muted">{{ hint }}</p>
      }
    </div>
  `,
})
export class SelectFieldComponent extends FieldBase {}

@Component({
  selector: 'app-textarea-field',
  standalone: true,
  imports: [ReactiveFormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-1.5">
      @if (label) { <label [attr.for]="id" class="block text-sm font-medium text-heading">{{ label }}</label> }
      <textarea [id]="id" [rows]="rows" [placeholder]="placeholder" [formControlName]="name" [class]="fieldClasses()"></textarea>
      @if (hasError) {
        <p class="text-xs text-error-500">{{ errorText }}</p>
      } @else if (hint) {
        <p class="text-xs text-muted">{{ hint }}</p>
      }
    </div>
  `,
})
export class TextAreaFieldComponent extends FieldBase {
  @Input() rows = 3;
  @Input() placeholder = '';
}
