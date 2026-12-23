import { Component, Signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  errorText,
  namelessControls,
  select,
  settle,
} from 'src/app/public/pro-form.testing';
import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';

import { InputCheckboxComponent } from './input-checkbox.component';

@Component({
  selector: 'pro-test-host',
  imports: [InputCheckboxComponent, ReactiveFormsModule],
  template: `
    <pro-input-checkbox label="Accept" [formControl]="control" />
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHostComponent {
  public readonly checkbox: Signal<InputCheckboxComponent> = viewChild.required(
    InputCheckboxComponent,
  );

  public readonly control: FormControl<boolean | null> = new FormControl<
    boolean | null
  >(null, {
    validators: [ANGULAR_VALIDATORS.required],
  });
}

describe('InputCheckboxComponent', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('renders the label with a required marker', (): void => {
    expect(select(fixture, 'mat-checkbox').textContent).toContain('Accept*');
  });

  it('shows a value written to the control', async (): Promise<void> => {
    host.control.setValue(true);
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').checked).toBe(true);

    host.control.setValue(false);
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').checked).toBe(false);
  });

  it('sends user input to the control and emits change', async (): Promise<void> => {
    const emitted: boolean[] = [];
    host.checkbox().change.subscribe((value: boolean): void => {
      emitted.push(value);
    });

    select<HTMLInputElement>(fixture, 'input').click();
    await settle(fixture);

    expect(host.control.value).toBe(true);
    expect(host.control.valid).toBe(true);
    expect(emitted).toEqual([true]);
  });

  it('resets an unchecked required checkbox to null', async (): Promise<void> => {
    const input: HTMLInputElement = select<HTMLInputElement>(fixture, 'input');
    input.click();
    await settle(fixture);
    input.click();
    await settle(fixture);

    expect(host.control.value).toBeNull();
    expect(host.control.invalid).toBe(true);
  });

  it('keeps false as the value when it is optional', async (): Promise<void> => {
    const emitted: boolean[] = [];
    host.checkbox().change.subscribe((value: boolean): void => {
      emitted.push(value);
    });
    host.control.removeValidators(ANGULAR_VALIDATORS.required);

    host.control.setValue(true);
    host.control.setValue(false);
    await settle(fixture);

    expect(host.control.value).toBe(false);
    expect(host.control.valid).toBe(true);
    expect(emitted).toEqual([true, false]);
  });

  it('emits nothing while it is disabled', (): void => {
    const emitted: boolean[] = [];
    host.checkbox().change.subscribe((value: boolean): void => {
      emitted.push(value);
    });

    host.control.disable();
    host.control.setValue(true);

    expect(emitted).toEqual([]);
  });

  it('has a name for screen readers', (): void => {
    expect(namelessControls(fixture)).toEqual([]);
  });

  it('applies the disabled state', async (): Promise<void> => {
    host.control.disable();
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').disabled).toBe(true);

    host.control.enable();
    await settle(fixture);
    expect(select<HTMLInputElement>(fixture, 'input').disabled).toBe(false);
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    expect(host.control.invalid).toBe(true);
    expect(errorText(fixture)).toBeNull();

    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Accept is required.');
  });

  it('associates the label with the checkbox', (): void => {
    const input: HTMLInputElement = select<HTMLInputElement>(fixture, 'input');
    const label: HTMLLabelElement = select<HTMLLabelElement>(
      fixture,
      'mat-checkbox label',
    );
    expect(input.id).not.toBe('');
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Accept');
  });
});
