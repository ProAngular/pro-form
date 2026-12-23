import {
  isEmptyString,
  isEmptyValue,
  isNonEmptyString,
  isNonEmptyValue,
  isNumber,
  isString,
  isWhitespaceString,
} from './type-checks';

describe('type checks', (): void => {
  it.each([
    [null, true],
    [undefined, true],
    ['', false],
    [0, false],
    [false, false],
  ])(
    'knows whether %j is an empty value',
    (value: unknown, isEmpty: boolean): void => {
      expect(isEmptyValue(value)).toBe(isEmpty);
      expect(isNonEmptyValue(value)).toBe(!isEmpty);
    },
  );

  it.each([
    [0, true],
    [-1.5, true],
    [NaN, false],
    ['1', false],
    [null, false],
  ])(
    'knows whether %j is a number',
    (value: unknown, expected: boolean): void => {
      expect(isNumber(value)).toBe(expected);
    },
  );

  it.each([
    ['', true],
    ['text', true],
    [Object('text'), true],
    [1, false],
    [null, false],
  ])(
    'knows whether %j is a string',
    (value: unknown, expected: boolean): void => {
      expect(isString(value)).toBe(expected);
    },
  );

  it.each([
    ['', true],
    [' ', false],
    [null, false],
  ])(
    'knows whether %j is the empty string',
    (value: unknown, expected: boolean): void => {
      expect(isEmptyString(value)).toBe(expected);
    },
  );

  it.each([
    ['', true, false],
    [' \t\n', true, false],
    [' text ', false, true],
    [1, false, false],
    [undefined, false, false],
  ])(
    'knows whether %j has more than whitespace',
    (value: unknown, isBlank: boolean, hasText: boolean): void => {
      expect(isWhitespaceString(value)).toBe(isBlank);
      expect(isNonEmptyString(value)).toBe(hasText);
    },
  );
});
