import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  errorText,
  namelessControls,
  root,
  select,
  selectAll,
  settle,
  textOf,
} from 'src/app/public/pro-form.testing';
import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';

import { InputRadioOptionComponent } from './input-radio-option.component';
import { InputRadioComponent } from './input-radio.component';

@Component({
  selector: 'pro-test-host',
  imports: [
    InputRadioComponent,
    InputRadioOptionComponent,
    ReactiveFormsModule,
  ],
  template: `
    <pro-input-radio hint="Pick one" label="Plan" [formControl]="control">
      <pro-input-radio-option value="free">Free</pro-input-radio-option>
      <pro-input-radio-option value="pro">Pro</pro-input-radio-option>
    </pro-input-radio>
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHostComponent {
  public readonly control: FormControl<null | string> = new FormControl<
    null | string
  >(null, {
    validators: [ANGULAR_VALIDATORS.required],
  });
}

describe('InputRadioComponent', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  function radios(): readonly HTMLInputElement[] {
    return selectAll<HTMLInputElement>(fixture, 'input');
  }

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('renders one radio button per option with its text', (): void => {
    expect(radios()).toHaveLength(2);
    expect(selectAll(fixture, 'mat-radio-button').map(textOf)).toEqual([
      'Free',
      'Pro',
    ]);
  });

  it('shows the label with a required marker and the hint', (): void => {
    expect(select(fixture, 'mat-label').textContent).toContain('Plan*');
    expect(select(fixture, 'mat-hint').textContent).toContain('Pick one');
  });

  it('shows a value written to the control', async (): Promise<void> => {
    host.control.setValue('pro');
    await settle(fixture);
    expect(
      radios().map((radio: HTMLInputElement): boolean => radio.checked),
    ).toEqual([false, true]);
  });

  it('sends user input to the control', async (): Promise<void> => {
    radios()[0]?.click();
    await settle(fixture);
    expect(host.control.value).toBe('free');

    radios()[1]?.click();
    await settle(fixture);
    expect(host.control.value).toBe('pro');
  });

  it('has a name for screen readers', (): void => {
    expect(namelessControls(fixture)).toEqual([]);
  });

  it('applies the disabled state', async (): Promise<void> => {
    host.control.disable();
    await settle(fixture);
    expect(
      radios().every((radio: HTMLInputElement): boolean => radio.disabled),
    ).toBe(true);

    host.control.enable();
    await settle(fixture);
    expect(
      radios().some((radio: HTMLInputElement): boolean => radio.disabled),
    ).toBe(false);
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    expect(errorText(fixture)).toBeNull();

    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Plan is required.');
  });

  it('names the radio group after the label and links each radio to its text', (): void => {
    const group: HTMLElement = select(fixture, 'mat-radio-group');
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-label')).toBe('Plan radio group');

    for (const radio of radios()) {
      const label: HTMLLabelElement | null = root(
        fixture,
      ).querySelector<HTMLLabelElement>(`label[for="${radio.id}"]`);
      expect(label).not.toBeNull();
    }
  });
});
