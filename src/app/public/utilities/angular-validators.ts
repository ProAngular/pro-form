import { ValidatorFn, Validators } from '@angular/forms';

/** The validators of Angular that a form control takes without calling them. */
interface AngularValidators {
  readonly email: ValidatorFn;
  readonly required: ValidatorFn;
}

/**
 * Angular's own validators, typed as plain functions so they can be passed on.
 * They have to stay the same functions, because `hasValidator()` compares them
 * by reference.
 */
export const ANGULAR_VALIDATORS: AngularValidators = Validators;
