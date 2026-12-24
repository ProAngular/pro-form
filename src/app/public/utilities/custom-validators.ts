import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { DateTime } from 'luxon';

import { isNumber } from './type-checks';

/** A number the way people type it, such as `42`, `-1.5` or `1e3`. */
const TYPED_NUMBER: RegExp = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

/** The number of a value. A number field stores what people type as text. */
function toNumber(value: unknown): null | number {
  if (isNumber(value)) {
    return value;
  }

  return typeof value === 'string' && TYPED_NUMBER.test(value.trim())
    ? Number(value)
    : null;
}

/** Validators for the values that Angular's own validators do not cover. */
export class CustomValidators {
  /**
   * Validates that a given value is a number, or the text of one. An empty value
   * is not a number.
   *
   * @returns A validator function that checks if the value is a number.
   */
  public static isNumber(): ValidatorFn {
    return (control: AbstractControl): null | ValidationErrors =>
      toNumber(control.value) === null ? { nonNumber: true } : null;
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
   * Validates that a given value is a whole number (integer), or the text of
   * one. Anything that is not a number passes, so combine it with `isNumber()`
   * when that matters.
   *
   * @returns A validator function that checks if the value is a whole number.
   */
  public static wholeNumber(): ValidatorFn {
    return (control: AbstractControl): null | ValidationErrors => {
      const value: null | number = toNumber(control.value);

      return value === null || Number.isInteger(value)
        ? null
        : { wholeNumber: true };
    };
  }
}
