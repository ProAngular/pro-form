import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import {
  Rendered,
  expectAccessibleNames,
  getText,
  queryElement,
  render,
} from 'src/app/testing';

import { App } from './app';

describe('App', (): void => {
  it('shows the example form between the header and the footer', async (): Promise<void> => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const { host }: Rendered<App> = await render(App);

    expect(host.querySelector('pro-header')).not.toBeNull();
    expect(getText(queryElement(host, 'pro-body h2', HTMLElement))).toBe(
      '@proangular/pro-form',
    );
    expect(host.querySelector('pro-body pro-example-form')).not.toBeNull();
    expect(host.querySelector('pro-footer')).not.toBeNull();
    expectAccessibleNames(host);
  });
});
