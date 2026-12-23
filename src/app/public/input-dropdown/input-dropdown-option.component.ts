import { Component, ElementRef, inject } from '@angular/core';
import { MatOption } from '@angular/material/core';

/** One choice of `pro-input-dropdown`. Its content is the text of the option. */
@Component({
  selector: 'pro-input-dropdown-option',
  template: `<ng-content />`,
})
export class InputDropdownOptionComponent extends MatOption {
  private readonly elementRef: ElementRef<HTMLElement> =
    inject<ElementRef<HTMLElement>>(ElementRef);

  public get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }
}
