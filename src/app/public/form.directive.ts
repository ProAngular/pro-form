import { AfterViewInit, Directive, Signal, viewChildren } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';

import { InputCheckboxComponent } from './input-checkbox/input-checkbox.component';
import { InputChipsComponent } from './input-chips/input-chips.component';
import { InputDatepickerComponent } from './input-datepicker/input-datepicker.component';
import { InputDropdownComponent } from './input-dropdown/input-dropdown.component';
import { InputRadioComponent } from './input-radio/input-radio.component';
import { InputTextareaComponent } from './input-textarea/input-textarea.component';
import { InputTimepickerComponent } from './input-timepicker/input-timepicker.component';
import { InputToggleComponent } from './input-toggle/input-toggle.component';
import { InputComponent } from './input/input.component';

type FormInput =
  | InputCheckboxComponent
  | InputChipsComponent
  | InputComponent
  | InputDatepickerComponent
  | InputDropdownComponent<unknown>
  | InputRadioComponent<unknown>
  | InputTextareaComponent
  | InputTimepickerComponent
  | InputToggleComponent;

/**
 * Extend it to get a form component that can show people what is still wrong with
 * the form: it marks the invalid inputs and scrolls to the first one.
 */
@Directive()
export class FormDirective<
  T extends { [K in keyof T]: AbstractControl },
> implements AfterViewInit {
  private readonly inputCheckboxes: Signal<readonly InputCheckboxComponent[]> =
    viewChildren(InputCheckboxComponent);
  private readonly inputChips: Signal<readonly InputChipsComponent[]> =
    viewChildren(InputChipsComponent);
  private readonly inputDatepickers: Signal<
    readonly InputDatepickerComponent[]
  > = viewChildren(InputDatepickerComponent);
  private readonly inputDropdowns: Signal<
    ReadonlyArray<InputDropdownComponent<unknown>>
  > = viewChildren(InputDropdownComponent);
  private readonly inputRadios: Signal<
    ReadonlyArray<InputRadioComponent<unknown>>
  > = viewChildren(InputRadioComponent);
  private readonly inputs: Signal<readonly InputComponent[]> =
    viewChildren(InputComponent);
  private readonly inputTextareas: Signal<readonly InputTextareaComponent[]> =
    viewChildren(InputTextareaComponent);
  private readonly inputTimepickers: Signal<
    readonly InputTimepickerComponent[]
  > = viewChildren(InputTimepickerComponent);
  private readonly inputToggles: Signal<readonly InputToggleComponent[]> =
    viewChildren(InputToggleComponent);

  /** Every form component has to set it, with the controls of its inputs. */
  protected readonly formGroup!: FormGroup<T>;

  /** Makes every invalid input show its error. */
  public highlightInvalidControls(): void {
    const inputs: readonly FormInput[] = this.formInputs;
    if (inputs.length === 0) {
      throw new Error('No inputs available for highlight!');
    }

    for (const input of inputs) {
      if (input.formControl.invalid) {
        input.formControl.markAsTouched();
      }
    }
  }

  public ngAfterViewInit(): void {
    if (!this.formGroup) {
      throw new Error('You must provide a `FormGroup` to `FormDirective`!');
    }
  }

  /**
   * Brings the first input on the page with an error into view.
   *
   * @returns The label of that input, or `null` when every input is valid.
   */
  public scrollToFirstInvalidControl(): null | string {
    const inputs: readonly FormInput[] = this.formInputs;
    if (inputs.length === 0) {
      throw new Error('No form inputs provided to scroll to!');
    }

    for (const input of inputs) {
      if (input.formControl.invalid) {
        input.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });

        return input.label();
      }
    }

    return null;
  }

  /** Goes back to the values the form started with. Does nothing without changes. */
  protected reset(): void {
    if (this.formGroup.pristine && this.formGroup.untouched) {
      return;
    }

    this.formGroup.reset();
  }

  /** The inputs in the order of the page. */
  private get formInputs(): readonly FormInput[] {
    const inputs: FormInput[] = [
      ...this.inputs(),
      ...this.inputCheckboxes(),
      ...this.inputChips(),
      ...this.inputDatepickers(),
      ...this.inputDropdowns(),
      ...this.inputRadios(),
      ...this.inputTextareas(),
      ...this.inputTimepickers(),
      ...this.inputToggles(),
    ];

    // Inputs never contain each other, so one always comes before the other.
    return inputs.sort((first: FormInput, second: FormInput): number =>
      first.elementRef.nativeElement.compareDocumentPosition(
        second.elementRef.nativeElement,
      ) === Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1,
    );
  }
}
