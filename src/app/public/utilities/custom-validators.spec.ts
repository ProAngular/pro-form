import { FormControl, ValidatorFn } from '@angular/forms';

import { DateTime } from 'luxon';

import { CustomValidators } from './custom-validators';

describe('CustomValidators', (): void => {
  const noon: DateTime = DateTime.local(2025, 6, 15, 12, 0);

  describe('minDateTime', (): void => {
    const validator: ValidatorFn = CustomValidators.minDateTime(noon);

    it('is valid for a later or equal DateTime', (): void => {
      expect(validator(new FormControl(noon.plus({ hours: 1 })))).toBeNull();
      expect(validator(new FormControl(noon))).toBeNull();
    });

    it('returns a min error for an earlier DateTime', (): void => {
      const earlier: DateTime = noon.minus({ hours: 1 });
      expect(validator(new FormControl(earlier))).toEqual({
        min: { actual: earlier, min: noon },
      });
    });

    it('ignores empty, invalid and non DateTime values', (): void => {
      expect(validator(new FormControl(null))).toBeNull();
      expect(validator(new FormControl('yesterday'))).toBeNull();
      expect(validator(new FormControl(DateTime.invalid('bad')))).toBeNull();
    });
  });

  describe('maxDateTime', (): void => {
    const validator: ValidatorFn = CustomValidators.maxDateTime(noon);

    it('is valid for an earlier or equal DateTime', (): void => {
      expect(validator(new FormControl(noon.minus({ hours: 1 })))).toBeNull();
      expect(validator(new FormControl(noon))).toBeNull();
    });

    it('returns a max error for a later DateTime', (): void => {
      const later: DateTime = noon.plus({ hours: 1 });
      expect(validator(new FormControl(later))).toEqual({
        max: { actual: later, max: noon },
      });
    });

    it('ignores empty, invalid and non DateTime values', (): void => {
      expect(validator(new FormControl(null))).toBeNull();
      expect(validator(new FormControl('tomorrow'))).toBeNull();
      expect(validator(new FormControl(DateTime.invalid('bad')))).toBeNull();
    });
  });

  describe('nonString', (): void => {
    it('rejects strings and accepts everything else', (): void => {
      expect(CustomValidators.nonString(new FormControl('text'))).toEqual({
        nonString: true,
      });
      expect(CustomValidators.nonString(new FormControl(5))).toBeNull();
      expect(CustomValidators.nonString(new FormControl(null))).toBeNull();
    });
  });

  describe('wholeNumber', (): void => {
    const validator: ValidatorFn = CustomValidators.wholeNumber();

    it('accepts integers and rejects decimals', (): void => {
      expect(validator(new FormControl(4))).toBeNull();
      expect(validator(new FormControl(4.5))).toEqual({ wholeNumber: true });
    });
  });

  describe('isNumber', (): void => {
    const validator: ValidatorFn = CustomValidators.isNumber();

    it('accepts numbers and rejects other text', (): void => {
      expect(validator(new FormControl(12))).toBeNull();
      expect(validator(new FormControl('abc'))).toEqual({ nonNumber: true });
    });
  });
});
