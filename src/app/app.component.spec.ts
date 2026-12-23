import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';
import {
  namelessControls,
  select,
  settle,
  textOf,
} from './public/pro-form.testing';

describe('AppComponent', (): void => {
  it('shows the example form between the header and the footer', async (): Promise<void> => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<AppComponent> =
      TestBed.createComponent(AppComponent);
    await settle(fixture);

    expect(select(fixture, 'pro-header')).not.toBeNull();
    expect(textOf(select(fixture, 'pro-body h2'))).toBe('@proangular/pro-form');
    expect(select(fixture, 'pro-body pro-form')).not.toBeNull();
    expect(textOf(select(fixture, 'pro-footer'))).toContain(
      String(new Date().getFullYear()),
    );
    expect(namelessControls(fixture)).toEqual([]);
  });
});
