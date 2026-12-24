import { isSameValue } from './is-same-value';

describe('isSameValue', (): void => {
  it('compares objects by what they hold', (): void => {
    expect(isSameValue({ id: 1 }, { id: 1 })).toBe(true);
    expect(isSameValue({ id: 1 }, { id: 2 })).toBe(false);
  });

  it('keeps values of different types apart', (): void => {
    expect(isSameValue(1, 1)).toBe(true);
    expect(isSameValue(1, '1')).toBe(false);
    expect(isSameValue(null, undefined)).toBe(false);
  });
});
