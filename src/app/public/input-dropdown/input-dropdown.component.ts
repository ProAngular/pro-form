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
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  MatOption,
  MatSelect,
  MatSelectModule,
} from '@angular/material/select';

import { InputLoadingComponent } from 'src/app/public/input-loading/input-loading.component';
import { InputDirective } from 'src/app/public/input.directive';
import { InputAppearance } from 'src/app/public/types';
import { isSameValue } from 'src/app/public/utilities/is-same-value';

import { InputDropdownOptionGroupComponent } from './input-dropdown-option-group.component';
import { InputDropdownOptionComponent } from './input-dropdown-option.component';

/**
 * A list to pick one or more choices from. Each choice is a
 * `pro-input-dropdown-option`, on its own or in a
 * `pro-input-dropdown-option-group`.
 */
@Component({
  selector: 'pro-input-dropdown[label]',
  templateUrl: './input-dropdown.component.html',
  imports: [
    FormsModule,
    InputLoadingComponent,
    MatFormFieldModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  styleUrl: './input-dropdown.component.scss',
})
export class InputDropdownComponent<T> extends InputDirective<T> {
  /** The look of the Material form field. */
  public readonly appearance: InputSignal<InputAppearance> =
    input<InputAppearance>('outline');
  /** Decides whether the value of an option is the selected one. */
  public readonly compareWith: InputSignal<MatSelect['compareWith']> =
    input<MatSelect['compareWith']>(isSameValue);
  public readonly matSelect: Signal<MatSelect | undefined> =
    viewChild(MatSelect);
  /**
   * Checks nothing by itself: add `Validators.maxLength()` to the form control.
   */
  public readonly max: InputSignalWithTransform<number | undefined, unknown> =
    input<number | undefined, unknown>(undefined, {
      transform: numberAttribute,
    });
  /** Lets people pick more than one option. */
  public readonly multiple: InputSignalWithTransform<boolean, unknown> = input(
    false,
    { transform: booleanAttribute },
  );
  public readonly optionGroups: Signal<
    readonly InputDropdownOptionGroupComponent[]
  > = contentChildren(InputDropdownOptionGroupComponent);
  public readonly options: Signal<readonly InputDropdownOptionComponent[]> =
    contentChildren(InputDropdownOptionComponent);

  protected get selectedOptions(): readonly InputDropdownOptionComponent[] {
    const selected: MatOption<unknown> | ReadonlyArray<MatOption<unknown>> =
      this.matSelect()?.selected ?? [];
    const values: ReadonlySet<unknown> = new Set<unknown>(
      (selected instanceof MatOption ? [selected] : selected).map(
        (option: MatOption<unknown>): unknown => option.value,
      ),
    );

    return this.optionGroups()
      .reduce<readonly InputDropdownOptionComponent[]>(
        (
          options: readonly InputDropdownOptionComponent[],
          group: InputDropdownOptionGroupComponent,
        ): readonly InputDropdownOptionComponent[] => [
          ...options,
          ...group.options(),
        ],
        this.options(),
      )
      .filter((option: InputDropdownOptionComponent): boolean =>
        values.has(option.value),
      );
  }
}
