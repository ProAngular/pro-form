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
class TestHostComponent {
  public readonly control: FormControl<DateTime | null> =
    new FormControl<DateTime | null>(null, {
      validators: [
        ANGULAR_VALIDATORS.required,
        CustomValidators.minDateTime(DateTime.local(2025, 1, 15, 9, 0)),
        CustomValidators.maxDateTime(DateTime.local(2025, 1, 15, 17, 0)),
      ],
    });
}

describe('InputTimepickerComponent', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  async function touch(): Promise<void> {
    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
  }

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('renders the input, the toggle and the hint', (): void => {
    expect(select(fixture, 'input')).not.toBeNull();
    expect(select(fixture, 'mat-timepicker-toggle button')).not.toBeNull();
    expect(select(fixture, 'mat-hint').textContent).toContain('Pick a time');
  });

  it('shows a value written to the control', async (): Promise<void> => {
    host.control.setValue(DateTime.local(2025, 1, 15, 10, 30));
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').value).toMatch(/10:30/);
  });

  it('sends user input to the control as a DateTime', async (): Promise<void> => {
    typeInto(select<HTMLInputElement>(fixture, 'input'), '2:15 PM');
    await settle(fixture);

    const value: DateTime | null = host.control.value;
    expect(value).toBeInstanceOf(DateTime);
    expect(value?.hour).toBe(14);
    expect(value?.minute).toBe(15);
  });

  it('applies the disabled state', async (): Promise<void> => {
    host.control.disable();
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').disabled).toBe(true);
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    expect(errorText(fixture)).toBeNull();

    await touch();
    expect(errorText(fixture)).toBe('Start time is required.');
  });

  it('shows the min and max errors with a formatted time', async (): Promise<void> => {
    host.control.setValue(DateTime.local(2025, 1, 15, 8, 0));
    await touch();
    expect(errorText(fixture)).toMatch(
      /^Start time must be at least 9:00 AM \(.+\)\.$/,
    );

    host.control.setValue(DateTime.local(2025, 1, 15, 18, 0));
    await touch();
    expect(errorText(fixture)).toMatch(
      /^Start time cannot exceed 5:00 PM \(.+\)\.$/,
    );
  });

  it('associates the label with the input', (): void => {
    const input: HTMLInputElement = select<HTMLInputElement>(fixture, 'input');
    const label: HTMLLabelElement = select<HTMLLabelElement>(fixture, 'label');
    expect(input.id).not.toBe('');
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Start time');
  });
});
