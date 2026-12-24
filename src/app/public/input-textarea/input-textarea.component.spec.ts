import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  Rendered,
  expectAccessibleNames,
  getErrorText,
  queryElement,
  render,
  settle,
  typeText,
} from 'src/app/testing';

import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';

import { InputTextareaComponent } from './input-textarea.component';

@Component({
  selector: 'pro-test-host',
  imports: [InputTextareaComponent, ReactiveFormsModule],
  template: `
    <pro-input-textarea
      hint="Say something"
      label="Message"
      [formControl]="control"
    />
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHost {
  public readonly control: FormControl<string> = new FormControl<string>('', {
    nonNullable: true,
    validators: [ANGULAR_VALIDATORS.required, Validators.minLength(5)],
  });
}

function setup(): Promise<Rendered<TestHost>> {
  return render(TestHost);
}

describe('InputTextareaComponent', (): void => {
  it('renders a textarea and the hint', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    expect(queryElement(host, 'textarea', HTMLElement)).not.toBeNull();
    expect(queryElement(host, 'mat-hint', HTMLElement).textContent).toContain(
      'Say something',
    );
    expectAccessibleNames(host);
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue('Hello there');
    await settle(fixture);
    expect(queryElement(host, 'textarea', HTMLTextAreaElement).value).toBe(
      'Hello there',
    );
  });

  it('sends user input to the control', async (): Promise<void> => {
    const { component, host }: Rendered<TestHost> = await setup();

    typeText(queryElement(host, 'textarea', HTMLTextAreaElement), 'Typed text');
    expect(component.control.value).toBe('Typed text');
  });

  it('applies the disabled state', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.disable();
    await settle(fixture);
    expect(queryElement(host, 'textarea', HTMLTextAreaElement).disabled).toBe(
      true,
    );
  });

  it('shows the required error only after the control is touched', async (): Promise<void> => {
    const { fixture, host }: Rendered<TestHost> = await setup();

    expect(getErrorText(host)).toBeNull();

    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Message is required.');
  });

  it('shows the minlength error', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue('abc');
    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Message must be at least 5 characters.');
  });

  it('shows the maxlength error', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.addValidators(Validators.maxLength(8));
    component.control.setValue('Far too long');
    component.control.markAsTouched();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Message cannot exceed 8 characters.');
  });

  it('associates the label with the textarea', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    const textarea: HTMLTextAreaElement = queryElement(
      host,
      'textarea',
      HTMLTextAreaElement,
    );
    const label: HTMLLabelElement = queryElement(
      host,
      'label',
      HTMLLabelElement,
    );
    expect(textarea.id).not.toBe('');
    expect(label.htmlFor).toBe(textarea.id);
    expect(label.textContent).toContain('Message');
  });
});
