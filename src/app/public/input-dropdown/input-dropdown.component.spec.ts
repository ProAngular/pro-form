import {
  Component,
  Signal,
  WritableSignal,
  signal,
  viewChild,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';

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

import { InputDropdownOptionGroupComponent } from './input-dropdown-option-group.component';
import { InputDropdownOptionComponent } from './input-dropdown-option.component';
import { InputDropdownComponent } from './input-dropdown.component';

@Component({
  selector: 'pro-test-host',
  imports: [
    InputDropdownComponent,
    InputDropdownOptionComponent,
    InputDropdownOptionGroupComponent,
    ReactiveFormsModule,
  ],
  template: `
    <pro-input-dropdown
      hint="Pick a fruit"
      label="Fruit"
      [formControl]="control"
    >
      <pro-input-dropdown-option value="apple">Apple</pro-input-dropdown-option>
      <pro-input-dropdown-option value="pear" [disabled]="true"
        >Pear</pro-input-dropdown-option
      >
      <pro-input-dropdown-option-group label="Citrus">
        <pro-input-dropdown-option value="lemon">{{
          text()
        }}</pro-input-dropdown-option>
      </pro-input-dropdown-option-group>
    </pro-input-dropdown>
    <button type="button" (click)="control.markAsTouched()">Touch</button>
  `,
})
class TestHost {
  public readonly control: FormControl<null | string> = new FormControl<
    null | string
  >(null, {
    validators: [ANGULAR_VALIDATORS.required],
  });

  public readonly text: WritableSignal<string> = signal<string>('Lemon');
}

@Component({
  selector: 'pro-test-multiple-host',
  imports: [
    InputDropdownComponent,
    InputDropdownOptionComponent,
    ReactiveFormsModule,
  ],
  template: `
    <pro-input-dropdown label="Fruits" multiple [formControl]="control">
      <pro-input-dropdown-option value="apple">Apple</pro-input-dropdown-option>
      <pro-input-dropdown-option value="lemon">Lemon</pro-input-dropdown-option>
      <pro-input-dropdown-option value="pear">Pear</pro-input-dropdown-option>
    </pro-input-dropdown>
  `,
})
class MultipleHost {
  public readonly control: FormControl<string[]> = new FormControl<string[]>(
    [],
    {
      nonNullable: true,
      validators: [Validators.minLength(2), Validators.maxLength(2)],
    },
  );
}

function optionByText(text: string): HTMLElement {
  const option: HTMLElement | undefined = overlayOptions().find(
    (element: HTMLElement): boolean => getText(element) === text,
  );
  if (!option) {
    throw new Error(`No option with the text "${text}".`);
  }

  return option;
}

function overlayOptions(): readonly HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('mat-option'));
}

/** An application can extend the dropdown and show what is selected. */
@Component({
  selector: 'pro-test-summary[label]',
  imports: [MatSelectModule, ReactiveFormsModule],
  template: `
    <mat-select [formControl]="formControl" [multiple]="multiple()">
      @for (option of options(); track option) {
        <mat-option [value]="option.value" />
      }
      @for (group of optionGroups(); track group) {
        @for (option of group.options(); track option) {
          <mat-option [value]="option.value" />
        }
      }
    </mat-select>
  `,
})
class SummaryDropdown extends InputDropdownComponent<unknown> {
  public get summary(): readonly string[] {
    return this.selectedOptions.map(
      (option: InputDropdownOptionComponent): string => getText(option.element),
    );
  }
}

@Component({
  selector: 'pro-test-summary-host',
  imports: [
    InputDropdownOptionComponent,
    InputDropdownOptionGroupComponent,
    ReactiveFormsModule,
    SummaryDropdown,
  ],
  template: `
    <pro-test-summary
      label="Fruit"
      [formControl]="control"
      [multiple]="multiple"
    >
      <pro-input-dropdown-option value="apple">Apple</pro-input-dropdown-option>
      <pro-input-dropdown-option value="pear">Pear</pro-input-dropdown-option>
      <pro-input-dropdown-option-group label="Citrus">
        <pro-input-dropdown-option value="lemon"
          >Lemon</pro-input-dropdown-option
        >
      </pro-input-dropdown-option-group>
    </pro-test-summary>
  `,
})
class SummaryHost {
  public readonly control: FormControl<unknown> = new FormControl<unknown>(
    null,
  );
  public readonly dropdown: Signal<SummaryDropdown> =
    viewChild.required(SummaryDropdown);
  public multiple: boolean = false;
}

function setup(): Promise<Rendered<TestHost>> {
  return render(TestHost);
}

describe('InputDropdownComponent', (): void => {
  it('renders the select and the hint', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    expect(queryElement(host, 'mat-select', HTMLElement)).not.toBeNull();
    expect(queryElement(host, 'mat-hint', HTMLElement).textContent).toContain(
      'Pick a fruit',
    );
  });

  it('shows a value written to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.setValue('lemon');
    await settle(fixture);
    expect(
      queryElement(host, '.mat-mdc-select-value', HTMLElement).textContent,
    ).toContain('Lemon');
  });

  it('lists options and option groups when opened', async (): Promise<void> => {
    const { fixture, host }: Rendered<TestHost> = await setup();

    queryElement(host, '.mat-mdc-select-trigger', HTMLElement).click();
    await settle(fixture);

    expect(overlayOptions().map(getText)).toEqual(['Apple', 'Pear', 'Lemon']);
    expect(document.querySelector('mat-optgroup')?.textContent ?? '').toContain(
      'Citrus',
    );
    expect(optionByText('Pear').getAttribute('aria-disabled')).toBe('true');
  });

  it('shows an option that changes later', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();
    component.control.setValue('lemon');
    await settle(fixture);
    component.text.set('Citron');
    await settle(fixture);

    expect(
      getText(queryElement(host, '.mat-mdc-select-value', HTMLElement)),
    ).toBe('Citron');
  });

  it('sends the chosen option to the control', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    queryElement(host, '.mat-mdc-select-trigger', HTMLElement).click();
    await settle(fixture);
    optionByText('Lemon').click();
    await settle(fixture);

    expect(component.control.value).toBe('lemon');
  });

  it('applies the disabled state', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> = await setup();

    component.control.disable();
    await settle(fixture);
    expect(
      queryElement(host, 'mat-select', HTMLElement).getAttribute(
        'aria-disabled',
      ),
    ).toBe('true');

    component.control.enable();
    await settle(fixture);
    expect(
      queryElement(host, 'mat-select', HTMLElement).getAttribute(
        'aria-disabled',
      ),
    ).toBe('false');
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    const { fixture, host }: Rendered<TestHost> = await setup();

    expect(getErrorText(host)).toBeNull();

    queryElement(host, ':scope > button', HTMLButtonElement).click();
    await settle(fixture);
    expect(getErrorText(host)).toBe('Fruit is required.');
  });

  it('labels the select with the floating label', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await setup();

    const label: HTMLLabelElement = queryElement(
      host,
      'label',
      HTMLLabelElement,
    );
    const labelledBy: null | string = queryElement(
      host,
      'mat-select',
      HTMLElement,
    ).getAttribute('aria-labelledby');
    expect(label.textContent).toContain('Fruit');
    expect(label.id).not.toBe('');
    expect(labelledBy).toContain(label.id);
    expectAccessibleNames(host);
  });
});

function setupMultiple(): Promise<Rendered<MultipleHost>> {
  return render(MultipleHost);
}

describe('InputDropdownComponent with multiple selection', (): void => {
  it('shows every selected option', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<MultipleHost> =
      await setupMultiple();

    component.control.setValue(['apple', 'lemon']);
    await settle(fixture);

    const text: string = getText(
      queryElement(host, '.mat-mdc-select-value', HTMLElement),
    );
    expect(text).toContain('Apple');
    expect(text).toContain('Lemon');
  });

  it.each([
    [['apple'], 'Fruits must have at least 2 selections.'],
    [['apple', 'lemon'], null],
    [['apple', 'lemon', 'pear'], 'Fruits cannot exceed 2 selections.'],
  ])(
    'checks how many options are selected: %j',
    async (value: string[], expected: null | string): Promise<void> => {
      const { component, fixture, host }: Rendered<MultipleHost> =
        await setupMultiple();

      component.control.setValue(value);
      component.control.markAsTouched();
      await settle(fixture);

      expect(getErrorText(host)).toBe(expected);
    },
  );
});

describe('InputDropdownComponent when it is extended', (): void => {
  it.each([
    [false, null, []],
    [false, 'pear', ['Pear']],
    [false, 'lemon', ['Lemon']],
    [true, [], []],
    [true, ['apple', 'lemon'], ['Apple', 'Lemon']],
  ])(
    'knows the selected options (multiple: %s, value: %j)',
    async (
      multiple: boolean,
      value: null | string | string[],
      expected: readonly string[],
    ): Promise<void> => {
      const fixture: ComponentFixture<SummaryHost> =
        TestBed.createComponent(SummaryHost);
      const component: SummaryHost = fixture.componentInstance;
      component.multiple = multiple;
      component.control.setValue(value);
      await settle(fixture);

      expect(component.dropdown().summary).toEqual(expected);
    },
  );
});
