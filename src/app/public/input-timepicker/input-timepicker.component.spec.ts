import { Component } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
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

import { InputTimepickerComponent } from './input-timepicker.component';

@Component({
  selector: 'pro-test-host',
  imports: [InputTimepickerComponent, ReactiveFormsModule],
  template: `
    <pro-input-timepicker
      hint="Pick a time"
      label="Start time"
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
        CustomValidators.minDateTime(DateTime.local(2025, 1, 15, 9, 0)),
        CustomValidators.maxDateTime(DateTime.local(2025, 1, 15, 17, 0)),
      ],
    });
}

@Component({
  selector: 'pro-test-limited-host',
  imports: [InputTimepickerComponent, ReactiveFormsModule],
  template: `
    <pro-input-timepicker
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

  protected readonly max: DateTime = DateTime.local(2025, 1, 15, 17, 0);
  protected readonly min: DateTime = DateTime.local(2025, 1, 15, 9, 0);
}

function setup(): Promise<Rendered<TestHost>> {
  return render(TestHost);
}

async function touch(
  fixture: ComponentFixture<TestHost>,
  host: HTMLElement,
): Promise<void> {
  queryElement(host, ':scope > button', HTMLButtonElement).click();
  await settle(fixture);
}

describe('InputTimepickerComponent', (): void => {
  it('renders the input, the toggle and the hint', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    expect(queryElement(host, 'input', HTMLElement)).not.toBeNull();
    expect(
      queryElement(host, 'mat-timepicker-toggle button', HTMLElement),
    ).not.toBeNull();
    expect(queryElement(host, 'mat-hint', HTMLElement).textContent).toContain(
      'Pick a time',
    );
    expectAccessibleNames(host);
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue(DateTime.local(2025, 1, 15, 10, 30));
    await settle(fixture);
    expect(queryElement(host, 'input', HTMLInputElement).value).toMatch(
      /10:30/,
    );
  });

  it('sends user input to the control as a DateTime', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    typeText(queryElement(host, 'input', HTMLInputElement), '2:15 PM');
    await settle(fixture);

    const value: DateTime | null = component.control.value;
    expect(value).toBeInstanceOf(DateTime);
    expect(value?.hour).toBe(14);
    expect(value?.minute).toBe(15);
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

    await touch(fixture, host);
    expect(getErrorText(host)).toBe('Start time is required.');
  });

  it('shows the min and max errors with a formatted time', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue(DateTime.local(2025, 1, 15, 8, 0));
    await touch(fixture, host);
    expect(getErrorText(host)).toMatch(
      /^Start time must be at least 9:00 AM \(.+\)\.$/,
    );

    component.control.setValue(DateTime.local(2025, 1, 15, 18, 0));
    await touch(fixture, host);
    expect(getErrorText(host)).toMatch(
      /^Start time cannot exceed 5:00 PM \(.+\)\.$/,
    );
  });

  it.each([
    ['8:00 AM', /^Start must be at least 9:00 AM \(.+\)\.$/],
    ['6:00 PM', /^Start cannot exceed 5:00 PM \(.+\)\.$/],
    ['no time', /^Start is invalid\.$/],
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
    expect(label.textContent).toContain('Start time');
  });
});
