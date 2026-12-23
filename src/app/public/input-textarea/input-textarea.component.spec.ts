import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  errorText,
  select,
  settle,
  typeInto,
} from 'src/app/public/pro-form.testing';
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
class TestHostComponent {
  public readonly control: FormControl<string> = new FormControl<string>('', {
    nonNullable: true,
    validators: [ANGULAR_VALIDATORS.required, Validators.minLength(5)],
  });
}

describe('InputTextareaComponent', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('renders a textarea and the hint', (): void => {
    expect(select(fixture, 'textarea')).not.toBeNull();
    expect(select(fixture, 'mat-hint').textContent).toContain('Say something');
  });

  it('shows a value written to the control', async (): Promise<void> => {
    host.control.setValue('Hello there');
    await settle(fixture);
    expect(select<HTMLTextAreaElement>(fixture, 'textarea').value).toBe(
      'Hello there',
    );
  });

  it('sends user input to the control', (): void => {
    typeInto(select<HTMLTextAreaElement>(fixture, 'textarea'), 'Typed text');
    expect(host.control.value).toBe('Typed text');
  });

  it('applies the disabled state', async (): Promise<void> => {
    host.control.disable();
    await settle(fixture);
    expect(select<HTMLTextAreaElement>(fixture, 'textarea').disabled).toBe(
      true,
    );
  });

  it('shows the required error only after the control is touched', async (): Promise<void> => {
    expect(errorText(fixture)).toBeNull();

    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Message is required.');
  });

  it('shows the minlength error', async (): Promise<void> => {
    host.control.setValue('abc');
    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Message must be at least 5 characters.');
  });

  it('shows the maxlength error', async (): Promise<void> => {
    host.control.addValidators(Validators.maxLength(8));
    host.control.setValue('Far too long');
    host.control.markAsTouched();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Message cannot exceed 8 characters.');
  });

  it('associates the label with the textarea', (): void => {
    const textarea: HTMLTextAreaElement = select<HTMLTextAreaElement>(
      fixture,
      'textarea',
    );
    const label: HTMLLabelElement = select<HTMLLabelElement>(fixture, 'label');
    expect(textarea.id).not.toBe('');
    expect(label.htmlFor).toBe(textarea.id);
    expect(label.textContent).toContain('Message');
  });
});
