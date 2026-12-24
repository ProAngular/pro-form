import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { DateTime } from 'luxon';

import {
  Rendered,
  expectAccessibleNames,
  getErrorText,
  queryElement,
  render,
  settle,
  typeText,
} from 'src/app/testing';

import { CustomValidators } from 'src/app/public/utilities';
import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';

import { InputDatepickerComponent } from './input-datepicker.component';

function shortDate(value: DateTime): string {
  return value.toLocaleString(DateTime.DATE_SHORT);
}

@Component({
  selector: 'pro-test-host',
  imports: [InputDatepickerComponent, ReactiveFormsModule],
  template: `
    <pro-input-datepicker
      hint="Pick a day"
      label="Start"
      [formControl]="control"
    />
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHost {
  public readonly control: FormControl<DateTime | null> =
    new FormControl<DateTime | null>(null, {
      validators: [
        ANGULAR_VALIDATORS.required,
        CustomValidators.minDateTime(DateTime.local(2025, 1, 1)),
        CustomValidators.maxDateTime(DateTime.local(2025, 12, 31)),
      ],
    });
}

@Component({
  selector: 'pro-test-limited-host',
  imports: [InputDatepickerComponent, ReactiveFormsModule],
  template: `
    <pro-input-datepicker
      label="Start"
      [formControl]="control"
      [max]="max"
      [min]="min"
    />
  `,
})
class LimitedHost {
  public readonly control: FormControl<DateTime | null> =
    new FormControl<DateTime | null>(null);

  protected readonly max: DateTime = DateTime.local(2025, 12, 31);
  protected readonly min: DateTime = DateTime.local(2025, 1, 1);
}

function setup(): Promise<Rendered<TestHost>> {
  return render(TestHost);
}

describe('InputDatepickerComponent', (): void => {
  it('renders the input, the toggle and the hint', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    expect(queryElement(host, 'input', HTMLElement)).not.toBeNull();
    expect(
      queryElement(host, 'mat-datepicker-toggle button', HTMLElement),
    ).not.toBeNull();
    expect(queryElement(host, 'mat-hint', HTMLElement).textContent).toContain(
      'Pick a day',
    );
    expectAccessibleNames(host);
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    const date: DateTime = DateTime.local(2025, 1, 15);
    component.control.setValue(date);
    await settle(fixture);
    expect(queryElement(host, 'input', HTMLInputElement).value).toBe(
      shortDate(date),
    );
  });

  it('sends user input to the control as a DateTime', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    const date: DateTime = DateTime.local(2025, 2, 20);
    typeText(queryElement(host, 'input', HTMLInputElement), shortDate(date));
    await settle(fixture);

    const value: DateTime | null = component.control.value;
    expect(value).toBeInstanceOf(DateTime);
    expect(value?.toISODate()).toBe('2025-02-20');
  });

  it('opens the calendar from the toggle', async (): Promise<void> => {
    const { fixture, host }: Rendered<TestHost> = await setup();

    queryElement(
      host,
      'mat-datepicker-toggle button',
      HTMLButtonElement,
    ).click();
    await settle(fixture);
    expect(document.querySelector('mat-calendar')).not.toBeNull();
  });

  it('applies the disabled state', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.disable();
    await settle(fixture);
    expect(queryElement(host, 'input', HTMLInputElement).disabled).toBe(true);
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    const { fixture, host }: Rendered<TestHost> = await setup();

    expect(getErrorText(host)).toBeNull();

    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Start is required.');
  });

  it('shows the min and max errors with a formatted date', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue(DateTime.local(2024, 6, 1));
    component.control.markAsTouched();
    await settle(fixture);
    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Start must be at least 01/01/2025.');

    component.control.setValue(DateTime.local(2026, 6, 1));
    await settle(fixture);
    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Start cannot exceed 12/31/2025.');
  });

  it.each([
    ['6/1/2024', /^Start must be at least 01\/01\/2025\.$/],
    ['6/1/2026', /^Start cannot exceed 12\/31\/2025\.$/],
    ['no date', /^Start is invalid\.$/],
  ])(
    'explains what is wrong with %s when it only has limits',
    async (text: string, expected: RegExp): Promise<void> => {
      const { component, fixture, host }: Rendered<LimitedHost> =
        await render(LimitedHost);
      typeText(queryElement(host, 'input', HTMLInputElement), text);
      component.control.markAsTouched();
      await settle(fixture);

      expect(getErrorText(host)).toMatch(expected);
    },
  );

  it('associates the label with the input', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    const input: HTMLInputElement = queryElement(
      host,
      'input',
      HTMLInputElement,
    );
    const label: HTMLLabelElement = queryElement(
      host,
      'label',
      HTMLLabelElement,
    );
    expect(input.id).not.toBe('');
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Start');
  });
});
