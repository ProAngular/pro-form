import { FormControl, FormGroup, Validators } from '@angular/forms';

import { DateTime } from 'luxon';

import { Option } from 'src/app/public/types';
import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';
import { CustomValidators } from 'src/app/public/utilities/custom-validators';

/** The controls of the example form, one for every kind of input. */
export interface FormGroupExample {
  checkboxOptional: FormControl<boolean | null>;
  checkboxRequired: FormControl<boolean | null>;
  chips: FormControl<null | readonly string[]>;
  count: FormControl<null | number>;
  date: FormControl<DateTime | null>;
  description: FormControl<null | string>;
  dropdown: FormControl<null | Option['value']>;
  dropdownMultiple: FormControl<null | ReadonlyArray<Option['value']>>;
  email: FormControl<null | string>;
  name: FormControl<null | string>;
  optionsRadio: FormControl<null | Option['value']>;
  password: FormControl<null | string>;
  time: FormControl<DateTime | null>;
  toggleOptional: FormControl<boolean | null>;
  toggleRequired: FormControl<boolean | null>;
}

/** The limits that both the validators and the hints of the form need. */
export interface FormGroupExampleValidation {
  readonly count: { readonly max: number; readonly min: number };
  readonly description: { readonly maxLength: number };
  readonly password: { readonly maxLength: number; readonly minLength: number };
}

/** The limits of the example form. */
export const formGroupExampleValidation: FormGroupExampleValidation = {
  count: { max: 100, min: 0 },
  description: { maxLength: 50 },
  password: { maxLength: 20, minLength: 8 },
};

const today: DateTime = DateTime.local().startOf('day');
const validation: FormGroupExampleValidation = formGroupExampleValidation;

/** The example form, empty. */
export const formGroupExample: FormGroup<FormGroupExample> =
  new FormGroup<FormGroupExample>({
    checkboxOptional: new FormControl<boolean | null>(null),
    checkboxRequired: new FormControl<boolean | null>(null, [
      ANGULAR_VALIDATORS.required,
    ]),
    chips: new FormControl<null | readonly string[]>(null, [
      ANGULAR_VALIDATORS.required,
      Validators.maxLength(3),
    ]),
    count: new FormControl<null | number>(null, [
      Validators.min(validation.count.min),
      Validators.max(validation.count.max),
    ]),
    date: new FormControl<DateTime | null>(null, [
      ANGULAR_VALIDATORS.required,
      CustomValidators.minDateTime(today),
      CustomValidators.maxDateTime(today.plus({ months: 1 })),
    ]),
    description: new FormControl<null | string>(null, [
      ANGULAR_VALIDATORS.required,
      Validators.maxLength(validation.description.maxLength),
    ]),
    dropdown: new FormControl<null | Option['value']>(null, [
      ANGULAR_VALIDATORS.required,
    ]),
    dropdownMultiple: new FormControl<null | ReadonlyArray<Option['value']>>(
      null,
      [ANGULAR_VALIDATORS.required, Validators.maxLength(2)],
    ),
    email: new FormControl<null | string>(null, [
      ANGULAR_VALIDATORS.email,
      ANGULAR_VALIDATORS.required,
    ]),
    name: new FormControl<null | string>(null, [ANGULAR_VALIDATORS.required]),
    optionsRadio: new FormControl<null | Option['value']>(null, [
      ANGULAR_VALIDATORS.required,
    ]),
    password: new FormControl<null | string>(null, [
      ANGULAR_VALIDATORS.required,
      Validators.minLength(validation.password.minLength),
      Validators.maxLength(validation.password.maxLength),
    ]),
    time: new FormControl<DateTime | null>(null, [
      ANGULAR_VALIDATORS.required,
      CustomValidators.minDateTime(today.set({ hour: 8 })),
      CustomValidators.maxDateTime(today.set({ hour: 20 })),
    ]),
    toggleOptional: new FormControl<boolean | null>(null),
    toggleRequired: new FormControl<boolean | null>(null, [
      ANGULAR_VALIDATORS.required,
    ]),
  });
