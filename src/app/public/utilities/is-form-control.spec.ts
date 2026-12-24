import { TestBed } from '@angular/core/testing';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { SignalFormControl } from '@angular/forms/signals/compat';

import { isFormControl } from './is-form-control';

describe('isFormControl', (): void => {
  it('accepts a form control that is made of signals', (): void => {
    TestBed.runInInjectionContext((): void => {
      expect(isFormControl(new SignalFormControl(''))).toBe(true);
    });
  });

  it('only accepts a form control', (): void => {
    expect(isFormControl(new FormControl(''))).toBe(true);
    expect(isFormControl(new FormGroup({}))).toBe(false);
    expect(isFormControl(new FormArray([]))).toBe(false);
    expect(isFormControl(null)).toBe(false);
    expect(isFormControl(undefined)).toBe(false);
  });
});
