import { Component, ElementRef, inject } from '@angular/core';
import { MatChip } from '@angular/material/chips';

/** One choice of `pro-input-chips`. Its content is the text of the chip. */
@Component({
  selector: 'pro-input-chip',
  template: `<ng-content />`,
})
export class InputChipComponent extends MatChip {
  private readonly elementRef: ElementRef<HTMLElement> =
    inject<ElementRef<HTMLElement>>(ElementRef);

  public get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }
}
