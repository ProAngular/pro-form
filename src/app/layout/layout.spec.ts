import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  namelessControls,
  select,
  textOf,
} from 'src/app/public/pro-form.testing';

import { BodyComponent, FooterComponent, HeaderComponent } from './index';

@Component({
  selector: 'pro-test-host',
  imports: [BodyComponent],
  template: '<pro-body>Content</pro-body>',
})
class TestHostComponent {}

describe('layout', (): void => {
  afterEach((): void => {
    vi.useRealTimers();
  });

  it('puts the content in the body', (): void => {
    const fixture: ComponentFixture<TestHostComponent> =
      TestBed.createComponent(TestHostComponent);

    expect(textOf(select(fixture, 'pro-body'))).toBe('Content');
  });

  it('links to the repository in the header', async (): Promise<void> => {
    const fixture: ComponentFixture<HeaderComponent> =
      TestBed.createComponent(HeaderComponent);
    await fixture.whenStable();

    expect(
      select<HTMLAnchorElement>(fixture, '[aria-label="GitHub Repo"]').href,
    ).toBe('https://github.com/ProAngular/pro-form');
    expect(namelessControls(fixture)).toEqual([]);
  });

  it.each([
    [2022, 'Copyright © Pro Angular 2022'],
    [2030, 'Copyright © Pro Angular 2022 - 2030'],
  ])(
    'shows the copyright in %i',
    async (year: number, expected: string): Promise<void> => {
      vi.useFakeTimers({ now: new Date(year, 5, 15), toFake: ['Date'] });
      const fixture: ComponentFixture<FooterComponent> =
        TestBed.createComponent(FooterComponent);
      await fixture.whenStable();

      expect(textOf(select(fixture, 'p'))).toBe(expected);
      expect(namelessControls(fixture)).toEqual([]);
    },
  );
});
