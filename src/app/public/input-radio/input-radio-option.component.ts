import {
  AfterContentChecked,
  Component,
  ElementRef,
  InputSignal,
  WritableSignal,
  inject,
  input,
  signal,
} from '@angular/core';

/** One choice of `pro-input-radio`. Its content is the text of the button. */
@Component({
  selector: 'pro-input-radio-option[value]',
  template: `<ng-content />`,
})
export class InputRadioOptionComponent<T> implements AfterContentChecked {
  private readonly elementRef: ElementRef<HTMLElement> =
    inject<ElementRef<HTMLElement>>(ElementRef);

  public readonly text: WritableSignal<string> = signal<string>('');
  /** What the form control gets when somebody picks this option. */
  public readonly value: InputSignal<T> = input.required<T>();

  public get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }

  public ngAfterContentChecked(): void {
    this.text.set(this.element.textContent);
  }
}
