import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';

import {
  errorText,
  root,
  select,
  settle,
  typeInto,
} from 'src/app/public/pro-form.testing';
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
class TestHostComponent {
  public readonly control: FormControl<string> = new FormControl<string>('', {
    nonNullable: true,
    validators: [ANGULAR_VALIDATORS.required],
  });
}

describe('InputComponent', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('renders a matInput with the configured type and hint', (): void => {
    const input: HTMLInputElement = select<HTMLInputElement>(fixture, 'input');
    expect(input.type).toBe('email');
    expect(select(fixture, 'mat-hint').textContent).toContain('Your full name');
  });

  it('shows a value written to the control', async (): Promise<void> => {
    host.control.setValue('Cody');
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').value).toBe('Cody');
  });

  it('sends user input to the control', (): void => {
    typeInto(select<HTMLInputElement>(fixture, 'input'), 'Tolene');
    expect(host.control.value).toBe('Tolene');
  });

  it('applies the disabled state', async (): Promise<void> => {
    host.control.disable();
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').disabled).toBe(true);

    host.control.enable();
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').disabled).toBe(false);
  });

  it('shows the required error only after the control is touched', async (): Promise<void> => {
    expect(errorText(fixture)).toBeNull();

    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Name is required.');
  });

  it('shows the email error for an invalid address', async (): Promise<void> => {
    host.control.addValidators(ANGULAR_VALIDATORS.email);
    host.control.setValue('not-an-email');
    host.control.markAsTouched();
    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Name must be a valid email address.');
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
    ['unknown', { unknown: true }, ''],
  ])(
    'shows the text for a %s error',
    async (
      _name: string,
      errors: ValidationErrors,
      expected: string,
    ): Promise<void> => {
      host.control.setErrors(errors);
      host.control.markAsTouched();
      await settle(fixture);

      expect(errorText(fixture)).toBe(expected);
    },
  );

  it('associates the label with the input', (): void => {
    const input: HTMLInputElement = select<HTMLInputElement>(fixture, 'input');
    const label: HTMLLabelElement = select<HTMLLabelElement>(fixture, 'label');
    expect(input.id).not.toBe('');
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Name');
  });

  it('uses the id as the name when no name is given', (): void => {
    const input: HTMLInputElement = select<HTMLInputElement>(fixture, 'input');
    expect(input.name).toBe(input.id);
    expect(root(fixture).querySelector('pro-input')).not.toBeNull();
  });
});
