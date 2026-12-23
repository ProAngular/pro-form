import {
  Component,
  InputSignal,
  Signal,
  contentChildren,
  input,
} from '@angular/core';

import { InputDropdownOptionComponent } from './input-dropdown-option.component';

/** Puts options of `pro-input-dropdown` together below a heading. */
@Component({
  selector: 'pro-input-dropdown-option-group[label]',
  template: `<ng-content />`,
})
export class InputDropdownOptionGroupComponent {
  /** The heading above the options. */
  public readonly label: InputSignal<string> = input.required<string>();
  public readonly options: Signal<readonly InputDropdownOptionComponent[]> =
    contentChildren(InputDropdownOptionComponent);
}
