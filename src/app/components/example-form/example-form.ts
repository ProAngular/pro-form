import { AsyncPipe, KeyValuePipe, NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';

import { DateTime } from 'luxon';

import { FormDirective } from 'src/app/public/form.directive';
import { InputCheckboxComponent } from 'src/app/public/input-checkbox/input-checkbox.component';
import { InputDatepickerComponent } from 'src/app/public/input-datepicker/input-datepicker.component';
import { InputDropdownOptionGroupComponent } from 'src/app/public/input-dropdown/input-dropdown-option-group.component';
import { InputDropdownOptionComponent } from 'src/app/public/input-dropdown/input-dropdown-option.component';
import { InputRadioComponent } from 'src/app/public/input-radio/input-radio.component';
import { InputTextareaComponent } from 'src/app/public/input-textarea/input-textarea.component';
import { InputTimepickerComponent } from 'src/app/public/input-timepicker/input-timepicker.component';
import { InputToggleComponent } from 'src/app/public/input-toggle/input-toggle.component';
import { InputComponent } from 'src/app/public/input/input.component';
import {
  InputChipComponent,
  InputChipsComponent,
  InputDropdownComponent,
  InputRadioOptionComponent,
} from 'src/app/public/public';
import { Option } from 'src/app/public/types';

import {
  FormGroupExample,
  FormGroupExampleValidation,
  formGroupExample,
  formGroupExampleValidation,
} from './form-group';

/** At least two choices, so the form can always fill in the first two. */
type Choices<T> = readonly [T, T, ...T[]];

const chips: Choices<string> = [
  'Chip 1',
  'Chip 2',
  'Chip 3',
  'Chip 4',
  'Chip 5',
  'Chip 6',
  'Chip 7',
  'Chip 8',
];

const dropdownOptions: Choices<Option> = [
  { label: 'Option 1', value: 'One' },
  { label: 'Option 2', value: '2' },
  { label: 'Option 3', value: 3 },
];

const groupedDropdownOptions: Choices<Option> = [
  { label: 'Option 4', value: 'Four' },
  { label: 'Option 5', value: '5' },
  { label: 'Option 6', value: 6 },
];

const radioOptions: Choices<Option> = [
  { label: 'Option 1', value: 1 },
  { label: 'Option 2', value: '2' },
  { label: 'Option 3', value: 3 },
];

/** The example form with every kind of input, its state and its errors. */
@Component({
  imports: [
    AsyncPipe,
    InputCheckboxComponent,
    InputChipComponent,
    InputChipsComponent,
    InputComponent,
    InputDatepickerComponent,
    InputDropdownComponent,
    InputDropdownOptionComponent,
    InputDropdownOptionGroupComponent,
    InputRadioComponent,
    InputRadioOptionComponent,
    InputTextareaComponent,
    InputTimepickerComponent,
    InputToggleComponent,
    KeyValuePipe,
    MatButtonModule,
    MatIconModule,
    NgTemplateOutlet,
    ReactiveFormsModule,
  ],
  selector: 'pro-example-form',
  styleUrl: './example-form.scss',
  templateUrl: './example-form.html',
})
export class ExampleForm extends FormDirective<FormGroupExample> {
  private readonly snackBar: MatSnackBar = inject(MatSnackBar);

  protected readonly chips: Choices<string> = chips;
  protected readonly dropdownOptions: Choices<Option> = dropdownOptions;
  protected override readonly formGroup: FormGroup<FormGroupExample> =
    formGroupExample;
  protected readonly groupedDropdownOptions: Choices<Option> =
    groupedDropdownOptions;
  protected readonly radioOptions: Choices<Option> = radioOptions;
  protected readonly today: DateTime = DateTime.local().startOf('day');
  protected readonly thirtyDaysFromNow: DateTime = this.today.plus({
    months: 1,
  });
  protected readonly toggleDisabledFormControl: FormControl<boolean | null> =
    new FormControl<boolean>(false);
  protected readonly toggleHideHintsFormControl: FormControl<boolean | null> =
    new FormControl<boolean>(false);
  protected readonly validation: FormGroupExampleValidation =
    formGroupExampleValidation;

  protected prefillForm(): void {
    this.formGroup.setValue({
      checkboxOptional: false,
      checkboxRequired: true,
      chips: [this.chips[0], this.chips[1]],
      count: 45,
      date: this.today.plus({ weeks: 1 }),
      description: 'Lorem ipsum dolor sit amet.',
      dropdown: this.dropdownOptions[0].value,
      dropdownMultiple: [
        this.dropdownOptions[0].value,
        this.dropdownOptions[1].value,
      ],
      email: 'test@test.com',
      name: 'John Doe',
      optionsRadio: this.radioOptions[0].value,
      password: 'password',
      time: this.today.set({ hour: 13 }), // 1 PM
      toggleOptional: false,
      toggleRequired: true,
    });
    this.formGroup.markAsDirty();
  }

  protected pretifyJson(value: unknown): string {
    return JSON.stringify(value, undefined, 4);
  }

  protected submit(): void {
    if (this.formGroup.invalid) {
      this.highlightInvalidControls();
      this.scrollToFirstInvalidControl();
      this.snackBar.open(
        'Form invalid! Please fix the displayed errors and try again.',
        'Dismiss',
        { duration: 3000 },
      );

      return;
    }

    this.snackBar.open('Form valid! Submitted successfully.', 'Dismiss', {
      duration: 3000,
    });
    this.formGroup.reset();
  }

  protected toggleDisabled(shouldDisable: boolean): void {
    if (shouldDisable) {
      this.formGroup.disable();

      return;
    }

    this.formGroup.enable();
  }
}
