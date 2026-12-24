import {
  Component,
  InputSignal,
  InputSignalWithTransform,
  input,
  numberAttribute,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { InputLoadingComponent } from 'src/app/public/input-loading/input-loading.component';
import { InputDirective } from 'src/app/public/input.directive';
import {
  InputAppearance,
  InputAutocomplete,
  InputType,
} from 'src/app/public/types';

/** A field for one line of text, also for numbers, emails and passwords. */
@Component({
  selector: 'pro-input[label]',
  templateUrl: './input.component.html',
  imports: [
    InputLoadingComponent,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
  ],
  styleUrl: './input.component.scss',
  // The native element has the `id`, and a page can only have it once.
  host: { '[attr.id]': 'null' },
})
export class InputComponent extends InputDirective<string> {
  /** The look of the Material form field. */
  public readonly appearance: InputSignal<InputAppearance> =
    input<InputAppearance>('outline');
  /** What the browser may fill in. */
  public readonly autocomplete: InputSignal<InputAutocomplete> =
    input<InputAutocomplete>('off');
  /** Checks nothing by itself: add `Validators.max()` to the form control. */
  public readonly max: InputSignalWithTransform<
    number | string | undefined,
    unknown
  > = input<number | string | undefined, unknown>(undefined, {
    transform: numberAttribute,
  });
  /**
   * Checks nothing by itself: add `Validators.maxLength()` to the form control.
   */
  public readonly maxLength: InputSignalWithTransform<
    number | string | undefined,
    unknown
  > = input<number | string | undefined, unknown>(undefined, {
    transform: numberAttribute,
  });
  /** Checks nothing by itself: add `Validators.min()` to the form control. */
  public readonly min: InputSignalWithTransform<
    number | string | undefined,
    unknown
  > = input<number | string | undefined, unknown>(undefined, {
    transform: numberAttribute,
  });
  /**
   * Checks nothing by itself: add `Validators.minLength()` to the form control.
   */
  public readonly minLength: InputSignalWithTransform<
    number | string | undefined,
    unknown
  > = input<number | string | undefined, unknown>(undefined, {
    transform: numberAttribute,
  });
  /** The native `name`. It is the `id` when you leave it out. */
  public readonly name: InputSignal<string | undefined> = input<
    string | undefined
  >(undefined);
  /** How much the arrows of a number field add or take away. */
  public readonly step: InputSignalWithTransform<
    number | string | undefined,
    unknown
  > = input<number | string | undefined, unknown>(undefined, {
    transform: numberAttribute,
  });
  /** The native `type`. */
  public readonly type: InputSignal<InputType> = input<InputType>('text');
}
