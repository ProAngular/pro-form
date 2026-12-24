import { Component, WritableSignal, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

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

import { InputChipComponent } from './input-chip.component';
import { InputChipsComponent } from './input-chips.component';

@Component({
  selector: 'pro-test-host',
  imports: [InputChipComponent, InputChipsComponent, ReactiveFormsModule],
  template: `
    <pro-input-chips label="Tags" [formControl]="control">
      <pro-input-chip value="alpha">Alpha</pro-input-chip>
      <pro-input-chip value="beta">Beta</pro-input-chip>
    </pro-input-chips>
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHost {
  public readonly control: FormControl<null | string> = new FormControl<
    null | string
  >(null, {
    validators: [ANGULAR_VALIDATORS.required],
  });
}

@Component({
  selector: 'pro-test-multiple-host',
  imports: [InputChipComponent, InputChipsComponent, ReactiveFormsModule],
  template: `
    <pro-input-chips label="Tags" multiple [formControl]="control">
      <pro-input-chip value="alpha">Alpha</pro-input-chip>
      <pro-input-chip value="beta">Beta</pro-input-chip>
      <pro-input-chip value="gamma">Gamma</pro-input-chip>
    </pro-input-chips>
  `,
})
class MultipleHost {
  public readonly control: FormControl<readonly string[]> = new FormControl<
    readonly string[]
  >([], {
    nonNullable: true,
    validators: [Validators.minLength(2), Validators.maxLength(2)],
  });
}

@Component({
  selector: 'pro-test-changing-host',
  imports: [InputChipComponent, InputChipsComponent, ReactiveFormsModule],
  template: `
    <pro-input-chips
      hint="Pick some"
      label="Tags"
      [formControl]="control"
      [hideHint]="hideHint()"
    >
      <pro-input-chip value="alpha" [disabled]="disabled()">{{
        text()
      }}</pro-input-chip>
      <pro-input-chip>Beta</pro-input-chip>
    </pro-input-chips>
  `,
})
class ChangingHost {
  public readonly control: FormControl<null | string> = new FormControl<
    null | string
  >(null);

  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly hideHint: WritableSignal<boolean> = signal<boolean>(false);
  public readonly text: WritableSignal<string> = signal<string>('Alpha');
}

function setup(): Promise<Rendered<TestHost>> {
  return render(TestHost);
}

function chips(host: HTMLElement): readonly HTMLElement[] {
  return queryElements(host, 'mat-chip-option', HTMLElement);
}

describe('InputChipsComponent', (): void => {
  it('renders one chip per pro-input-chip with its text', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    expect(chips(host).map(getText)).toEqual(['Alpha', 'Beta']);
    expectAccessibleNames(host);
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue('beta');
    await settle(fixture);
    expect(
      chips(host).map((chip: HTMLElement): boolean =>
        chip.classList.contains('mdc-evolution-chip--selected'),
      ),
    ).toEqual([false, true]);
  });

  it('sends user input to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    queryElement(
      host,
      'mat-chip-option .mat-mdc-chip-action',
      HTMLElement,
    ).click();
    await settle(fixture);
    expect(component.control.value).toBe('alpha');
  });

  it('applies the disabled state', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.disable();
    await settle(fixture);
    expect(
      queryElement(host, 'mat-chip-listbox', HTMLElement).getAttribute(
        'aria-disabled',
      ),
    ).toBe('true');
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    const { fixture, host }: Rendered<TestHost> = await setup();

    expect(getErrorText(host)).toBeNull();

    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Tags is required.');
  });

  it('says that a value is invalid when it has no text for the error', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();
    component.control.setErrors({ other: true });
    component.control.markAsTouched();
    await settle(fixture);

    expect(getErrorText(host)).toBe('Tags is invalid.');
  });

  it('shows a chip that changes later', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<ChangingHost> =
      await render(ChangingHost);
    component.disabled.set(true);
    component.text.set('Alfa');
    await settle(fixture);

    expect(chips(host).map(getText)).toEqual(['Alfa', 'Beta']);
    expect(chips(host)[0]?.classList).toContain('mat-mdc-chip-disabled');
  });

  it('uses the text of a chip that has no value', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<ChangingHost> =
      await render(ChangingHost);
    queryElements(host, '.mat-mdc-chip-action', HTMLElement)[1]?.click();
    await settle(fixture);

    expect(component.control.value).toBe('Beta');
  });

  it('shows the hint until it is hidden', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<ChangingHost> =
      await render(ChangingHost);
    expect(getText(queryElement(host, 'mat-hint', HTMLElement))).toBe(
      'Pick some',
    );

    component.hideHint.set(true);
    await settle(fixture);
    expect(host.querySelector('mat-hint')).toBeNull();
  });

  it('names the listbox after the label', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    const listbox: HTMLElement = queryElement(
      host,
      'mat-chip-listbox',
      HTMLElement,
    );
    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(listbox.getAttribute('aria-label')).toBe('Tags');
  });
});

describe('InputChipsComponent with multiple selection', (): void => {
  it.each([
    [['alpha'], 'Tags must have at least 2 selections.'],
    [['alpha', 'beta'], null],
    [['alpha', 'beta', 'gamma'], 'Tags cannot exceed 2 selections.'],
  ])(
    'checks how many chips are selected: %j',
    async (
      value: readonly string[],
      expected: null | string,
    ): Promise<void> => {
      const { component, fixture, host }: Rendered<MultipleHost> =
        await render(MultipleHost);
      const control: FormControl<readonly string[]> = component.control;
      control.setValue(value);
      control.markAsTouched();
      await settle(fixture);

      expect(
        queryElements(host, '.mdc-evolution-chip--selected', HTMLElement).map(
          getText,
        ),
      ).toHaveLength(value.length);
      expect(getErrorText(host)).toBe(expected);
    },
  );
});
