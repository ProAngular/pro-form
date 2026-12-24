import { Component, Signal, viewChild } from '@angular/core';
import {
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';

import {
  Rendered,
  expectAccessibleNames,
  getErrorText,
  getText,
  queryElement,
  render,
  settle,
} from 'src/app/testing';

import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';

import { InputCheckboxComponent } from './input-checkbox.component';

@Component({
  selector: 'pro-test-host',
  imports: [InputCheckboxComponent, ReactiveFormsModule],
  template: `
    <pro-input-checkbox hint="A hint" label="Accept" [formControl]="control" />
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHost {
  public readonly checkbox: Signal<InputCheckboxComponent> = viewChild.required(
    InputCheckboxComponent,
  );

  public readonly control: FormControl<boolean | null> = new FormControl<
    boolean | null
  >(null, {
    validators: [ANGULAR_VALIDATORS.required],
  });
}

function setup(): Promise<Rendered<TestHost>> {
  return render(TestHost);
}

describe('InputCheckboxComponent', (): void => {
  it('renders the label with a required marker', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    expect(
      queryElement(host, 'mat-checkbox', HTMLElement).textContent,
    ).toContain('Accept*');
    expectAccessibleNames(host);
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue(true);
    await settle(fixture);
    expect(queryElement(host, 'input', HTMLInputElement).checked).toBe(true);

    component.control.setValue(false);
    await settle(fixture);
    expect(queryElement(host, 'input', HTMLInputElement).checked).toBe(false);
  });

  it('sends user input to the control and emits change', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    const emitted: boolean[] = [];
    component.checkbox().change.subscribe((value: boolean): void => {
      emitted.push(value);
    });

    queryElement(host, 'input', HTMLInputElement).click();
    await settle(fixture);

    expect(component.control.value).toBe(true);
    expect(component.control.valid).toBe(true);
    expect(emitted).toEqual([true]);
  });

  it('resets an unchecked required checkbox to null', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    const input: HTMLInputElement = queryElement(
      host,
      'input',
      HTMLInputElement,
    );
    input.click();
    await settle(fixture);
    input.click();
    await settle(fixture);

    expect(component.control.value).toBeNull();
    expect(component.control.invalid).toBe(true);
  });

  it('keeps false as the value when it is optional', async (): Promise<void> => {
    const { component, fixture }: Rendered<TestHost> = await setup();

    const emitted: boolean[] = [];
    component.checkbox().change.subscribe((value: boolean): void => {
      emitted.push(value);
    });
    component.control.removeValidators(ANGULAR_VALIDATORS.required);

    component.control.setValue(true);
    component.control.setValue(false);
    await settle(fixture);

    expect(component.control.value).toBe(false);
    expect(component.control.valid).toBe(true);
    expect(emitted).toEqual([true, false]);
  });

  it('keeps the errors of other validators', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();
    component.control.addValidators((): ValidationErrors => ({ other: true }));

    component.control.setValue(true);
    component.control.markAsTouched();
    await settle(fixture);

    expect(component.control.errors).toEqual({ other: true });
    expect(getErrorText(host)).toBe('Accept is invalid.');
  });

  it('shows the hint until there is an error', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();
    expect(getText(queryElement(host, 'mat-hint', HTMLElement))).toBe('A hint');

    component.control.markAsTouched();
    await settle(fixture);
    expect(host.querySelector('mat-hint')).toBeNull();
    expect(getErrorText(host)).toBe('Accept is required.');
  });

  it('emits nothing while it is disabled', async (): Promise<void> => {
    const { component }: Rendered<TestHost> = await setup();

    const emitted: boolean[] = [];
    component.checkbox().change.subscribe((value: boolean): void => {
      emitted.push(value);
    });

    component.control.disable();
    component.control.setValue(true);

    expect(emitted).toEqual([]);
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

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    expect(component.control.invalid).toBe(true);
    expect(getErrorText(host)).toBeNull();

    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Accept is required.');
  });

  it('associates the label with the checkbox', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    const input: HTMLInputElement = queryElement(
      host,
      'input',
      HTMLInputElement,
    );
    const label: HTMLLabelElement = queryElement(
      host,
      'mat-checkbox label',
      HTMLLabelElement,
    );
    expect(input.id).not.toBe('');
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Accept');
  });
});
