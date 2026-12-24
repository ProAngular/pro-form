import { Component, WritableSignal, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  Rendered,
  expectAccessibleNames,
  getErrorText,
  getText,
  queryElement,
  queryElements,
  render,
  settle,
} from 'src/app/testing';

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
      <pro-input-radio-option value="free">{{ text() }}</pro-input-radio-option>
      <pro-input-radio-option value="pro">Pro</pro-input-radio-option>
    </pro-input-radio>
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHost {
  public readonly control: FormControl<null | string> = new FormControl<
    null | string
  >(null, {
    validators: [ANGULAR_VALIDATORS.required],
  });

  public readonly text: WritableSignal<string> = signal<string>('Free');
}

function setup(): Promise<Rendered<TestHost>> {
  return render(TestHost);
}

function radios(host: HTMLElement): readonly HTMLInputElement[] {
  return queryElements(host, 'input', HTMLInputElement);
}

describe('InputRadioComponent', (): void => {
  it('renders one radio button per option with its text', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    expect(radios(host)).toHaveLength(2);
    expect(
      queryElements(host, 'mat-radio-button', HTMLElement).map(getText),
    ).toEqual(['Free', 'Pro']);
    expectAccessibleNames(host);
  });

  it('shows the label with a required marker and the hint', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    expect(queryElement(host, 'mat-label', HTMLElement).textContent).toContain(
      'Plan*',
    );
    expect(queryElement(host, 'mat-hint', HTMLElement).textContent).toContain(
      'Pick one',
    );
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue('pro');
    await settle(fixture);
    expect(
      radios(host).map((radio: HTMLInputElement): boolean => radio.checked),
    ).toEqual([false, true]);
  });

  it('sends user input to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    radios(host)[0]?.click();
    await settle(fixture);
    expect(component.control.value).toBe('free');

    radios(host)[1]?.click();
    await settle(fixture);
    expect(component.control.value).toBe('pro');
  });

  it('applies the disabled state', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.disable();
    await settle(fixture);
    expect(
      radios(host).every((radio: HTMLInputElement): boolean => radio.disabled),
    ).toBe(true);

    component.control.enable();
    await settle(fixture);
    expect(
      radios(host).some((radio: HTMLInputElement): boolean => radio.disabled),
    ).toBe(false);
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    const { fixture, host }: Rendered<TestHost> = await setup();

    expect(getErrorText(host)).toBeNull();

    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Plan is required.');
  });

  it('says that a value is invalid when it has no text for the error', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();
    component.control.setErrors({ other: true });
    component.control.markAsTouched();
    await settle(fixture);

    expect(getErrorText(host)).toBe('Plan is invalid.');
  });

  it('shows an option that changes later', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();
    component.text.set('Gratis');
    await settle(fixture);

    expect(
      queryElements(host, 'mat-radio-button', HTMLElement).map(getText),
    ).toEqual(['Gratis', 'Pro']);
  });

  it('names the radio group after the label and links each radio to its text', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    const group: HTMLElement = queryElement(
      host,
      'mat-radio-group',
      HTMLElement,
    );
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-label')).toBe('Plan radio group');

    for (const radio of radios(host)) {
      const label: HTMLLabelElement | null =
        host.querySelector<HTMLLabelElement>(`label[for="${radio.id}"]`);
      expect(label).not.toBeNull();
    }
  });
});
