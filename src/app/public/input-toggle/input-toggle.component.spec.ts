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

import { InputToggleComponent } from './input-toggle.component';

@Component({
  selector: 'pro-test-host',
  imports: [InputToggleComponent, ReactiveFormsModule],
  template: `
    <pro-input-toggle label="Notify me" [formControl]="control" />
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHostComponent {
  public readonly control: FormControl<boolean | null> = new FormControl<
    boolean | null
  >(null, {
    validators: [ANGULAR_VALIDATORS.required],
  });

  public readonly toggle: Signal<InputToggleComponent> =
    viewChild.required(InputToggleComponent);
}

describe('InputToggleComponent', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('renders the label with a required marker', (): void => {
    expect(select(fixture, 'mat-slide-toggle').textContent).toContain(
      'Notify me*',
    );
  });

  it('shows a value written to the control', async (): Promise<void> => {
    host.control.setValue(true);
    await settle(fixture);
    expect(
      select<HTMLButtonElement>(fixture, 'button[role="switch"]').getAttribute(
        'aria-checked',
      ),
    ).toBe('true');

    host.control.setValue(false);
    await settle(fixture);
    expect(
      select<HTMLButtonElement>(fixture, 'button[role="switch"]').getAttribute(
        'aria-checked',
      ),
    ).toBe('false');
  });

  it('sends user input to the control and emits change', async (): Promise<void> => {
    const emitted: boolean[] = [];
    host.toggle().change.subscribe((value: boolean): void => {
      emitted.push(value);
    });

    select<HTMLButtonElement>(fixture, 'button[role="switch"]').click();
    await settle(fixture);

    expect(host.control.value).toBe(true);
    expect(host.control.valid).toBe(true);
    expect(emitted).toEqual([true]);
  });

  it('resets an untoggled required switch to null', async (): Promise<void> => {
    const toggle: HTMLButtonElement = select<HTMLButtonElement>(
      fixture,
      'button[role="switch"]',
    );
    toggle.click();
    await settle(fixture);
    toggle.click();
    await settle(fixture);

    expect(host.control.value).toBeNull();
    expect(host.control.invalid).toBe(true);
  });

  it('keeps false as the value when it is optional', async (): Promise<void> => {
    const emitted: boolean[] = [];
    host.toggle().change.subscribe((value: boolean): void => {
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
    host.toggle().change.subscribe((value: boolean): void => {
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
    expect(
      select<HTMLButtonElement>(fixture, 'button[role="switch"]').disabled,
    ).toBe(true);

    host.control.enable();
    await settle(fixture);
    expect(
      select<HTMLButtonElement>(fixture, 'button[role="switch"]').disabled,
    ).toBe(false);
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    expect(host.control.invalid).toBe(true);
    expect(errorText(fixture)).toBeNull();

    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Notify me is required.');
  });

  it('associates the label with the switch', (): void => {
    const toggle: HTMLButtonElement = select<HTMLButtonElement>(
      fixture,
      'button[role="switch"]',
    );
    const label: HTMLLabelElement = select<HTMLLabelElement>(
      fixture,
      'mat-slide-toggle label',
    );
    expect(toggle.id).not.toBe('');
    expect(label.htmlFor).toBe(toggle.id);
    expect(toggle.getAttribute('aria-labelledby')).toBe(label.id);
  });
});
