import { AbstractControl, FormControl } from '@angular/forms';

/**
 * Tells a form control from a group, an array and a missing control. The type of
 * the value cannot be checked, so the caller has to know it.
 */
export function isFormControl<T>(
  control: AbstractControl | null | undefined,
): control is FormControl<T> {
  return control instanceof FormControl;
}
