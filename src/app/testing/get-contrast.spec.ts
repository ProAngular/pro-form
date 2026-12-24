import { getContrast } from './get-contrast';

describe('getContrast', (): void => {
  it('returns the highest ratio for black and white', (): void => {
    expect(getContrast('#000000', '#fff')).toBeCloseTo(21);
  });

  it('returns 1 for the same color', (): void => {
    expect(getContrast('#0b5cad', '#0b5cad')).toBe(1);
  });

  it('matches a known pair in either order', (): void => {
    expect(getContrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    expect(getContrast('#ffffff', '#767676')).toBeCloseTo(4.54, 2);
  });
});
