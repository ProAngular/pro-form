import {
  AfterContentChecked,
  Component,
  ElementRef,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { MatChip } from '@angular/material/chips';

import { Choice, isSameChoice } from 'src/app/public/utilities/choice';

/** One choice of `pro-input-chips`. Its content is the text of the chip. */
@Component({
  selector: 'pro-input-chip',
  template: `<ng-content />`,
})
export class InputChipComponent extends MatChip implements AfterContentChecked {
  private readonly elementRef: ElementRef<HTMLElement> =
    inject<ElementRef<HTMLElement>>(ElementRef);

  /** What the list shows. A chip of Material has no signals to read it from. */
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

  /** The text of the chip when it has no value of its own. */
  public override get value(): unknown {
    const value: unknown = this._value;

    return value === undefined ? this.element.textContent.trim() : value;
  }

  public override set value(value: unknown) {
    this._value = value;
  }
}
