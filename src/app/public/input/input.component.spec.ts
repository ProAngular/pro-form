import { Component } from '@angular/core';
import {
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';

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

import { InputComponent } from './input.component';

@Component({
  selector: 'pro-test-host',
  imports: [InputComponent, ReactiveFormsModule],
  template: `
    <pro-input
      hint="Your full name"
      label="Name"
      type="email"
      [formControl]="control"
    />
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHost {
  public readonly control: FormControl<string> = new FormControl<string>('', {
    nonNullable: true,
    validators: [ANGULAR_VALIDATORS.required],
  });
}

@Component({
  selector: 'pro-test-number-host',
  imports: [InputComponent, ReactiveFormsModule],
  template: '<pro-input label="Count" type="number" [formControl]="control" />',
})
class NumberHost {
  public readonly control: FormControl<null | string> = new FormControl<
    null | string
  >(null, {
    validators: [CustomValidators.isNumber(), CustomValidators.wholeNumber()],
  });
}

function setup(): Promise<Rendered<TestHost>> {
  return render(TestHost);
}

describe('InputComponent', (): void => {
  it('renders a matInput with the configured type and hint', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    const input: HTMLInputElement = queryElement(
      host,
      'input',
      HTMLInputElement,
    );
    expect(input.type).toBe('email');
    expect(queryElement(host, 'mat-hint', HTMLElement).textContent).toContain(
      'Your full name',
    );
    expectAccessibleNames(host);
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue('Cody');
    await settle(fixture);
    expect(queryElement(host, 'input', HTMLInputElement).value).toBe('Cody');
  });

  it.each([
    ['42', null],
    ['4.5', 'Count must be a whole number.'],
    ['', 'Count must be a number.'],
  ])(
    'checks the number "%s" that somebody types',
    async (text: string, expected: null | string): Promise<void> => {
      const { component, fixture, host }: Rendered<NumberHost> =
        await render(NumberHost);
      typeText(queryElement(host, 'input', HTMLInputElement), text);
      component.control.markAsTouched();
      await settle(fixture);

      expect(getErrorText(host)).toBe(expected);
    },
  );

  it('sends user input to the control', async (): Promise<void> => {
    const { component, host }: Rendered<TestHost> = await setup();

    typeText(queryElement(host, 'input', HTMLInputElement), 'Tolene');
    expect(component.control.value).toBe('Tolene');
  });

  it('applies the disabled state', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.disable();
    await settle(fixture);
    expect(queryElement(host, 'input', HTMLInputElement).disabled).toBe(true);

    component.control.enable();
    await settle(fixture);
    expect(queryElement(host, 'input', HTMLInputElement).disabled).toBe(false);
  });

  it('shows the required error only after the control is touched', async (): Promise<void> => {
    const { fixture, host }: Rendered<TestHost> = await setup();

    expect(getErrorText(host)).toBeNull();

    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Name is required.');
  });

  it('shows the email error for an invalid address', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.addValidators(ANGULAR_VALIDATORS.email);
    component.control.setValue('not-an-email');
    component.control.markAsTouched();
    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Name must be a valid email address.');
  });

  it.each([
    ['min', { min: { min: 1 } }, 'Name must be at least 1.'],
    ['max', { max: { max: 9 } }, 'Name cannot exceed 9.'],
    [
      'minlength',
      { minlength: { requiredLength: 2 } },
      'Name must be at least 2 characters.',
    ],
    [
      'maxlength',
      { maxlength: { requiredLength: 5 } },
      'Name cannot exceed 5 characters.',
    ],
    ['nonNumber', { nonNumber: true }, 'Name must be a number.'],
    ['wholeNumber', { wholeNumber: true }, 'Name must be a whole number.'],
    ['unknown', { unknown: true }, 'Name is invalid.'],
  ])(
    'shows the text for a %s error',
    async (
      _name: string,
      errors: ValidationErrors,
      expected: string,
    ): Promise<void> => {
      const { component, fixture, host }: Rendered<TestHost> = await setup();

      component.control.setErrors(errors);
      component.control.markAsTouched();
      await settle(fixture);

      expect(getErrorText(host)).toBe(expected);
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
    expect(label.textContent).toContain('Name');
  });

  it('uses the id as the name when no name is given', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    const input: HTMLInputElement = queryElement(
      host,
      'input',
      HTMLInputElement,
    );
    expect(input.name).toBe(input.id);
    expect(host.querySelector('pro-input')).not.toBeNull();
  });
});
