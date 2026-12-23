import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { DateTime } from 'luxon';

import {
  errorText,
  select,
  settle,
  typeInto,
} from 'src/app/public/pro-form.testing';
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
class TestHostComponent {
  public readonly control: FormControl<DateTime | null> =
    new FormControl<DateTime | null>(null, {
      validators: [
        ANGULAR_VALIDATORS.required,
        CustomValidators.minDateTime(DateTime.local(2025, 1, 1)),
        CustomValidators.maxDateTime(DateTime.local(2025, 12, 31)),
      ],
    });
}

describe('InputDatepickerComponent', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('renders the input, the toggle and the hint', (): void => {
    expect(select(fixture, 'input')).not.toBeNull();
    expect(select(fixture, 'mat-datepicker-toggle button')).not.toBeNull();
    expect(select(fixture, 'mat-hint').textContent).toContain('Pick a day');
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const date: DateTime = DateTime.local(2025, 1, 15);
    host.control.setValue(date);
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').value).toBe(
      shortDate(date),
    );
  });

  it('sends user input to the control as a DateTime', async (): Promise<void> => {
    const date: DateTime = DateTime.local(2025, 2, 20);
    typeInto(select<HTMLInputElement>(fixture, 'input'), shortDate(date));
    await settle(fixture);

    const value: DateTime | null = host.control.value;
    expect(value).toBeInstanceOf(DateTime);
    expect(value?.toISODate()).toBe('2025-02-20');
  });

  it('opens the calendar from the toggle', async (): Promise<void> => {
    select<HTMLButtonElement>(fixture, 'mat-datepicker-toggle button').click();
    await settle(fixture);
    expect(document.querySelector('mat-calendar')).not.toBeNull();
  });

  it('applies the disabled state', async (): Promise<void> => {
    host.control.disable();
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').disabled).toBe(true);
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    expect(errorText(fixture)).toBeNull();

    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Start is required.');
  });

  it('shows the min and max errors with a formatted date', async (): Promise<void> => {
    host.control.setValue(DateTime.local(2024, 6, 1));
    host.control.markAsTouched();
    await settle(fixture);
    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Start must be at least 01/01/2025.');

    host.control.setValue(DateTime.local(2026, 6, 1));
    await settle(fixture);
    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Start cannot exceed 12/31/2025.');
  });

  it('associates the label with the input', (): void => {
    const input: HTMLInputElement = select<HTMLInputElement>(fixture, 'input');
    const label: HTMLLabelElement = select<HTMLLabelElement>(fixture, 'label');
    expect(input.id).not.toBe('');
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Start');
  });
});
