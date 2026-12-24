import {
  Component,
  InputSignal,
  InputSignalWithTransform,
  Signal,
  booleanAttribute,
  contentChildren,
  input,
  numberAttribute,
  viewChild,
} from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatChipListbox, MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';

import { InputDirective } from 'src/app/public/input.directive';
import { isSameValue } from 'src/app/public/utilities/is-same-value';

import { InputChipComponent } from './input-chip.component';

/** Chips to pick one or more choices. Each choice is a `pro-input-chip`. */
@Component({
  selector: 'pro-input-chips[label]',
  templateUrl: './input-chips.component.html',
  styleUrl: './input-chips.component.scss',
  imports: [
    FormsModule,
    MatChipsModule,
    MatFormFieldModule,
    ReactiveFormsModule,
  ],
})
export class InputChipsComponent extends InputDirective<string> {
  public readonly chips: Signal<readonly InputChipComponent[]> =
    contentChildren(InputChipComponent);
  /** Decides whether the value of a chip is the selected one. */
  public readonly compareWith: InputSignal<MatChipListbox['compareWith']> =
    input<MatChipListbox['compareWith']>(isSameValue);
  public readonly matChipListbox: Signal<MatChipListbox | undefined> =
    viewChild(MatChipListbox);
  /**
   * Checks nothing by itself: add `Validators.maxLength()` to the form control.
   */
  public readonly max: InputSignalWithTransform<number | undefined, unknown> =
    input<number | undefined, unknown>(undefined, {
      transform: numberAttribute,
    });
  /** Lets people pick more than one chip. */
  public readonly multiple: InputSignalWithTransform<boolean, unknown> = input(
    false,
    { transform: booleanAttribute },
  );
}
