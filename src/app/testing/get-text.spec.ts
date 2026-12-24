import { getText } from './get-text';

describe('getText', (): void => {
  it('puts the text on one line', (): void => {
    const element: HTMLElement = document.createElement('p');
    element.innerHTML = '\n  First\n  <b>second</b>\n';

    expect(getText(element)).toBe('First second');
  });
});
