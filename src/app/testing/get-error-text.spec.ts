import { getErrorText } from './get-error-text';

describe('getErrorText', (): void => {
  it('returns the text of the first error', (): void => {
    const root: HTMLElement = document.createElement('div');
    root.innerHTML = '<mat-error> One </mat-error><mat-error>Two</mat-error>';

    expect(getErrorText(root)).toBe('One');
  });

  it('returns null when there is no error', (): void => {
    expect(getErrorText(document.createElement('div'))).toBeNull();
  });
});
