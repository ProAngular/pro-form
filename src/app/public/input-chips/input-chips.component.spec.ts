import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  errorText,
  namelessControls,
  select,
  selectAll,
  settle,
  textOf,
} from 'src/app/public/pro-form.testing';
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
class TestHostComponent {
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
class MultipleHostComponent {
  public readonly control: FormControl<readonly string[]> = new FormControl<
    readonly string[]
  >([], {
    nonNullable: true,
    validators: [Validators.minLength(2), Validators.maxLength(2)],
  });
}

describe('InputChipsComponent', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  function chips(): readonly HTMLElement[] {
    return selectAll(fixture, 'mat-chip-option');
  }

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('renders one chip per pro-input-chip with its text', (): void => {
    expect(chips().map(textOf)).toEqual(['Alpha', 'Beta']);
  });

  it('shows a value written to the control', async (): Promise<void> => {
    host.control.setValue('beta');
    await settle(fixture);
    expect(
      chips().map((chip: HTMLElement): boolean =>
        chip.classList.contains('mdc-evolution-chip--selected'),
      ),
    ).toEqual([false, true]);
  });

  it('sends user input to the control', async (): Promise<void> => {
    select(fixture, 'mat-chip-option .mat-mdc-chip-action').click();
    await settle(fixture);
    expect(host.control.value).toBe('alpha');
  });

  it('has a name for screen readers', (): void => {
    expect(namelessControls(fixture)).toEqual([]);
  });

  it('applies the disabled state', async (): Promise<void> => {
    host.control.disable();
    await settle(fixture);
    expect(
      select(fixture, 'mat-chip-listbox').getAttribute('aria-disabled'),
    ).toBe('true');
  });

  it('shows the required error after markAsTouched', async (): Promise<void> => {
    expect(errorText(fixture)).toBeNull();

    select<HTMLButtonElement>(fixture, ':scope > button').click();
    await settle(fixture);
    expect(errorText(fixture)).toBe('Tags is required.');
  });

  it('names the listbox after the label', (): void => {
    const listbox: HTMLElement = select(fixture, 'mat-chip-listbox');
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
      const fixture: ComponentFixture<MultipleHostComponent> =
        TestBed.createComponent(MultipleHostComponent);
      const control: FormControl<readonly string[]> =
        fixture.componentInstance.control;
      control.setValue(value);
      control.markAsTouched();
      await settle(fixture);

      expect(
        selectAll(fixture, '.mdc-evolution-chip--selected').map(textOf),
      ).toHaveLength(value.length);
      expect(errorText(fixture)).toBe(expected);
    },
  );
});
