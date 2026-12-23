import { FormArray, FormControl, FormGroup } from '@angular/forms';

import { isFormControl } from './is-form-control';

describe('isFormControl', (): void => {
  it('only accepts a form control', (): void => {
    expect(isFormControl(new FormControl(''))).toBe(true);
    expect(isFormControl(new FormGroup({}))).toBe(false);
    expect(isFormControl(new FormArray([]))).toBe(false);
    expect(isFormControl(null)).toBe(false);
    expect(isFormControl(undefined)).toBe(false);
  });
});
