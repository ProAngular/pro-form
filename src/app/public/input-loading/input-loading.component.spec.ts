import { Component, WritableSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { MockInstance } from 'vitest';

import {
  Rendered,
  expectAccessibleNames,
  getHost,
  queryElement,
} from 'src/app/testing';

import { InputLoadingComponent } from './input-loading.component';

@Component({
  selector: 'pro-test-host',
  imports: [InputLoadingComponent],
  template: `
    <pro-input-loading
      [hideHint]="hideHint()"
      [hint]="hint()"
      [label]="label()"
    />
  `,
})
class TestHost {
  public readonly hideHint: WritableSignal<boolean> = signal<boolean>(false);

  public readonly hint: WritableSignal<string | undefined> = signal<
    string | undefined
  >('Fetching data');

  public readonly label: WritableSignal<string | undefined> = signal<
    string | undefined
  >('Name');
}

function setup(): Rendered<TestHost> {
  const fixture: ComponentFixture<TestHost> = TestBed.createComponent(TestHost);
  fixture.detectChanges();

  return {
    component: fixture.componentInstance,
    fixture,
    host: getHost(fixture),
  };
}

function input(host: HTMLElement): HTMLInputElement {
  return queryElement(host, 'input', HTMLInputElement);
}

describe('InputLoadingComponent', (): void => {
  // `render()` would wait for these timers, so `setup()` does without it.
  beforeEach((): void => {
    vi.useFakeTimers();
  });

  afterEach((): void => {
    vi.useRealTimers();
  });

  it('renders a disabled input', (): void => {
    const { host }: Rendered<TestHost> = setup();

    expect(input(host).disabled).toBe(true);
    expectAccessibleNames(host);
  });

  it('animates the loading text with the label', (): void => {
    const { host }: Rendered<TestHost> = setup();

    vi.advanceTimersByTime(500);
    expect(input(host).value).toBe('Loading "Name".');

    vi.advanceTimersByTime(500);
    expect(input(host).value).toBe('Loading "Name"..');

    vi.advanceTimersByTime(500);
    expect(input(host).value).toBe('Loading "Name"...');

    vi.advanceTimersByTime(500);
    expect(input(host).value).toBe('Loading "Name"');

    vi.advanceTimersByTime(500);
    expect(input(host).value).toBe('Loading "Name".');
  });

  it('uses plain loading text without a label', (): void => {
    const { component, fixture, host }: Rendered<TestHost> = setup();

    component.label.set(undefined);
    fixture.detectChanges();

    vi.advanceTimersByTime(500);
    expect(input(host).value).toBe('Loading.');
    expectAccessibleNames(host);
  });

  it('shows the hint and hides it on request', (): void => {
    const { component, fixture, host }: Rendered<TestHost> = setup();

    expect(queryElement(host, 'mat-hint', HTMLElement).textContent).toContain(
      'Fetching data',
    );

    component.hideHint.set(true);
    fixture.detectChanges();
    expect(host.querySelector('mat-hint')).toBeNull();
    expect(
      queryElement(host, 'pro-input-loading', HTMLElement).classList,
    ).toContain('hide-hint');
  });

  it('stops the timer when destroyed', (): void => {
    const { fixture }: Rendered<TestHost> = setup();

    const setValue: MockInstance<FormControl['setValue']> = vi.spyOn(
      FormControl.prototype,
      'setValue',
    );
    vi.advanceTimersByTime(500);
    expect(setValue).toHaveBeenCalledTimes(1);

    setValue.mockClear();
    fixture.destroy();
    vi.advanceTimersByTime(2000);
    expect(setValue).not.toHaveBeenCalled();
    setValue.mockRestore();
  });
});
