import { version } from 'package.json';

import {
  Rendered,
  expectAccessibleNames,
  getText,
  queryElement,
  render,
} from 'src/app/testing';

import { Footer } from './footer';

describe('Footer', (): void => {
  afterEach((): void => {
    vi.useRealTimers();
  });

  it.each([
    [2022, 'Copyright © Pro Angular 2022'],
    [2030, 'Copyright © Pro Angular 2022 - 2030'],
  ])(
    'shows the copyright in %i',
    async (year: number, expected: string): Promise<void> => {
      vi.useFakeTimers({ now: new Date(year, 5, 15), toFake: ['Date'] });
      const { host }: Rendered<Footer> = await render(Footer);

      expect(getText(queryElement(host, 'p', HTMLElement))).toBe(expected);
      expectAccessibleNames(host);
    },
  );

  it('shows the version of the package', async (): Promise<void> => {
    const { host }: Rendered<Footer> = await render(Footer);

    expect(getText(host)).toContain(`v${version}`);
  });
});
