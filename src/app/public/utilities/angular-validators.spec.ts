import { FormControl, Validators } from '@angular/forms';

import { ANGULAR_VALIDATORS } from './angular-validators';

describe('ANGULAR_VALIDATORS', (): void => {
  it('has the functions of Angular itself, so hasValidator() finds them', (): void => {
    const control: FormControl<null | string> = new FormControl<null | string>(
      null,
      [ANGULAR_VALIDATORS.required, ANGULAR_VALIDATORS.email],
    );

    expect(ANGULAR_VALIDATORS).toBe(Validators);
    expect(control.hasValidator(ANGULAR_VALIDATORS.required)).toBe(true);
    expect(control.errors).toEqual({ required: true });

    control.setValue('not-an-email');
    expect(control.errors).toEqual({ email: true });
  });
});
