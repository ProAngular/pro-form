import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
} from '@angular/forms';

/**
 * Tells a form control from a group, an array and a missing control. The type of
 * the value cannot be checked, so the caller has to know it.
 */
export function isFormControl<T>(
  control: AbstractControl | null | undefined,
): control is FormControl<T> {
  // Not `instanceof FormControl`, because a `SignalFormControl` isn't one.
  return (
    control instanceof AbstractControl &&
    !(control instanceof FormArray) &&
    !(control instanceof FormGroup)
  );
}
