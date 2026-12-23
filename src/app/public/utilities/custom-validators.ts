import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { DateTime } from 'luxon';

import { isNumber } from './type-checks';

/** Validators for the values that Angular's own validators do not cover. */
export class CustomValidators {
  /**
   * Validates that a given value is a number.
   *
   * @returns A validator function that checks if the value is a number.
   */
  public static isNumber(): ValidatorFn {
    return (control: AbstractControl): null | ValidationErrors =>
      isNumber(control.value) ? null : { nonNumber: true };
  }

  /**
   * Validates that a given DateTime value does not exceed a maximum allowed
   * DateTime.
   *
   * @param max The maximum allowed DateTime.
   * @returns A validator function that checks if the value exceeds the max
   * DateTime.
   */
  public static maxDateTime(max: DateTime): ValidatorFn {
    return (control: AbstractControl): null | ValidationErrors => {
      const value: unknown = control.value;

      return DateTime.isDateTime(value) && value.isValid && value > max
        ? { max: { max, actual: value } }
        : null;
    };
  }

  /**
   * Validates that a given DateTime value is not earlier than a minimum allowed
   * DateTime.
   *
   * @param min The minimum allowed DateTime.
   * @returns A validator function that checks if the value is below the min
   * DateTime.
   */
  public static minDateTime(min: DateTime): ValidatorFn {
    return (control: AbstractControl): null | ValidationErrors => {
      const value: unknown = control.value;

      return DateTime.isDateTime(value) && value.isValid && value < min
        ? { min: { min, actual: value } }
        : null;
    };
  }

  /**
   * Validates that a given value is **not** a string.
   *
   * @param control The form control being validated.
   * @returns A validation error if the value is a string, otherwise null.
   */
  public static nonString(control: AbstractControl): null | ValidationErrors {
    return typeof control.value === 'string' ? { nonString: true } : null;
  }

  /**
   * Validates that a given value is a whole number (integer). Anything that is
   * not a number passes, so combine it with `isNumber()` when that matters.
   *
   * @returns A validator function that checks if the value is a whole number.
   */
  public static wholeNumber(): ValidatorFn {
    return (control: AbstractControl): null | ValidationErrors => {
      const value: unknown = control.value;

      return !isNumber(value) || Number.isInteger(value)
        ? null
        : { wholeNumber: true };
    };
  }
}
