import {
  ChangeDetectorRef,
  Directive,
  DoCheck,
  ElementRef,
  InputSignal,
  InputSignalWithTransform,
  Signal,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  FormControl,
  NgControl,
} from '@angular/forms';
import {
  MAT_FORM_FIELD_DEFAULT_OPTIONS,
  MatFormFieldDefaultOptions,
  SubscriptSizing,
} from '@angular/material/form-field';

import { Subject } from 'rxjs';

import { ANGULAR_VALIDATORS } from './utilities/angular-validators';
import { isFormControl } from './utilities/is-form-control';

/** Makes the default `id` of every input on the page different. */
let id: number = 0;

/**
 * What every input of the package has in common: the form control it belongs to
 * and the texts around it. Extend it to build an input of your own.
 */
@Directive({
  host: {
    '[class.hide-hint]': 'hideHint()',
  },
})
export abstract class InputDirective<T>
  implements ControlValueAccessor, DoCheck
{
  public constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  private readonly changeDetectorRef: ChangeDetectorRef =
    inject(ChangeDetectorRef);
  private readonly formFieldDefaults: MatFormFieldDefaultOptions | null =
    inject(MAT_FORM_FIELD_DEFAULT_OPTIONS, { optional: true });
  private lastControl: FormControl<T> | null = null;
  private lastStatus: null | string = null;
  private lastTouched: boolean | null = null;

  public readonly elementRef: ElementRef<HTMLElement> =
    inject<ElementRef<HTMLElement>>(ElementRef);
  /**
   * Hides the hint and the space below the input. An error is then only read by
   * screen readers.
   */
  public readonly hideHint: InputSignalWithTransform<boolean, unknown> = input(
    false,
    { transform: booleanAttribute },
  );
  /** Help that shows below the input until there is an error. */
  public readonly hint: InputSignal<null | number | string> = input<
    null | number | string
  >(null);
  /**
   * Goes on the native element of `pro-input` and `pro-input-textarea`, so a
   * label outside the input can point at it.
   */
  public readonly id: InputSignal<string> = input<string>(
    `pro-input-${String(++id)}`,
  );
  /** Names the input, on the page and in its error messages. */
  public readonly label: InputSignal<string> = input.required<string>();
  public readonly ngControl: NgControl | null = inject(NgControl, {
    optional: true,
    self: true,
  });
  public onChange: (value: T) => void = (): void => undefined;
  public onTouched: () => void = (): void => undefined;
  /** Shows inside the input while it has no value. */
  public readonly placeholder: InputSignal<null | string> = input<
    null | string
  >(null);
  public writeValue: (value: T) => void = (): void => undefined;

  /** Tells which form control the input has now, also when it gets another one. */
  protected readonly controlChanges: Subject<FormControl<T>> = new Subject<
    FormControl<T>
  >();
  /** Without a hint the form field also gives up the space it keeps for one. */
  protected readonly subscriptSizing: Signal<SubscriptSizing> = computed(
    (): SubscriptSizing =>
      this.hideHint()
        ? 'dynamic'
        : (this.formFieldDefaults?.subscriptSizing ?? 'fixed'),
  );

  /** Throws when the input has no form control. */
  public get formControl(): FormControl<T> {
    const control: FormControl<T> | null = this.currentControl;
    if (!control) {
      throw new Error(`Input "${this.label()}" doesn't have a form control!`);
    }

    return control;
  }

  public get isRequired(): boolean {
    return this.formControl.hasValidator(ANGULAR_VALIDATORS.required);
  }

  /**
   * Touched and status changes made from outside the template (for example
   * `markAsTouched()` from a parent) don't notify signals, and neither does
   * another form control, so mark the view for check when one of them changes.
   */
  public ngDoCheck(): void {
    const control: AbstractControl | null | undefined = this.ngControl?.control;
    if (!isFormControl<T>(control)) {
      return;
    }

    if (control !== this.lastControl) {
      this.lastControl = control;
      this.controlChanges.next(control);
      this.changeDetectorRef.markForCheck();
    }

    if (
      control.touched !== this.lastTouched ||
      control.status !== this.lastStatus
    ) {
      this.lastTouched = control.touched;
      this.lastStatus = control.status;
      this.changeDetectorRef.markForCheck();
    }
  }

  public registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public scrollIntoView(options: ScrollIntoViewOptions | undefined): void {
    this.elementRef.nativeElement.scrollIntoView({
      behavior: 'smooth',
      ...options,
    });
  }

  /** The form control, or `null` as long as the `NgControl` has none. */
  protected get currentControl(): FormControl<T> | null {
    if (!this.ngControl) {
      throw new Error('Input requires a NgControl to be provided.');
    }

    const control: AbstractControl | null = this.ngControl.control;

    return isFormControl<T>(control) ? control : null;
  }
}
