import {
  AfterContentChecked,
  Component,
  ElementRef,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { MatOption } from '@angular/material/core';

import { Choice, isSameChoice } from 'src/app/public/utilities/choice';

/** One choice of `pro-input-dropdown`. Its content is the text of the option. */
@Component({
  selector: 'pro-input-dropdown-option',
  template: `<ng-content />`,
})
export class InputDropdownOptionComponent
  extends MatOption
  implements AfterContentChecked
{
  private readonly elementRef: ElementRef<HTMLElement> =
    inject<ElementRef<HTMLElement>>(ElementRef);

  /** What the list shows. An option of Material has no signals for all of it. */
  public readonly choice: WritableSignal<Choice> = signal<Choice>(
    { disabled: false, text: '', value: undefined },
    { equal: isSameChoice },
  );

  public get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }

  public ngAfterContentChecked(): void {
    this.choice.set({
      disabled: this.disabled,
      text: this.element.textContent,
      value: this.value,
    });
  }
}
