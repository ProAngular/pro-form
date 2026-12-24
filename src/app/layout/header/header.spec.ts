import {
  Rendered,
  expectAccessibleNames,
  queryElement,
  render,
} from 'src/app/testing';

import { Header } from './header';

describe('Header', (): void => {
  it('links to the repository', async (): Promise<void> => {
    const { host }: Rendered<Header> = await render(Header);

    expect(
      queryElement(host, '[aria-label="GitHub Repo"]', HTMLAnchorElement).href,
    ).toBe('https://github.com/ProAngular/pro-form');
    expectAccessibleNames(host);
  });
});
