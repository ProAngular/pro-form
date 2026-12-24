import { Component, Signal, contentChildren } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';

import { InputDirective } from 'src/app/public/input.directive';

import { InputRadioOptionComponent } from './input-radio-option.component';

/**
 * Radio buttons to pick one of a few choices. Each choice is a
 * `pro-input-radio-option`.
 */
@Component({
  selector: 'pro-input-radio[label]',
  templateUrl: './input-radio.component.html',
  imports: [MatFormFieldModule, MatRadioModule, ReactiveFormsModule],
  styleUrl: './input-radio.component.scss',
})
export class InputRadioComponent<T> extends InputDirective<T> {
  protected readonly options: Signal<
    ReadonlyArray<InputRadioOptionComponent<T>>
  > = contentChildren<InputRadioOptionComponent<T>>(InputRadioOptionComponent);
}
