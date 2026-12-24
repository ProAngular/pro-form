import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { Rendered, getText, queryElement, render } from 'src/app/testing';

import { FormDirective } from './form.directive';
import { InputChipComponent } from './input-chips/input-chip.component';
import { InputChipsComponent } from './input-chips/input-chips.component';
import { InputDropdownOptionGroupComponent } from './input-dropdown/input-dropdown-option-group.component';
import { InputDropdownOptionComponent } from './input-dropdown/input-dropdown-option.component';
import { InputDropdownComponent } from './input-dropdown/input-dropdown.component';
import { InputRadioOptionComponent } from './input-radio/input-radio-option.component';
import { InputRadioComponent } from './input-radio/input-radio.component';

interface Controls {
  choice: FormControl<string>;
}

@Component({
  selector: 'pro-test-host',
  imports: [
    InputChipComponent,
    InputChipsComponent,
    InputDropdownComponent,
    InputDropdownOptionComponent,
    InputDropdownOptionGroupComponent,
    InputRadioComponent,
    InputRadioOptionComponent,
    ReactiveFormsModule,
  ],
  template: `
    <pro-input-chips label="Chips" [formControl]="formGroup.controls.choice">
      <pro-input-chip value="a">A</pro-input-chip>
    </pro-input-chips>
    <pro-input-dropdown
      label="Dropdown"
      [formControl]="formGroup.controls.choice"
    >
      <pro-input-dropdown-option-group label="Group">
        <pro-input-dropdown-option value="a">A</pro-input-dropdown-option>
      </pro-input-dropdown-option-group>
    </pro-input-dropdown>
    <pro-input-radio label="Radio" [formControl]="formGroup.controls.choice">
      <pro-input-radio-option value="a">A</pro-input-radio-option>
    </pro-input-radio>
  `,
})
class TestHost extends FormDirective<Controls> {
  protected override readonly formGroup: FormGroup<Controls> =
    new FormGroup<Controls>({
      choice: new FormControl<string>('', { nonNullable: true }),
    });
}

/**
 * An application can swap parts of the package in its own specs, and Angular then
 * compiles them again from their metadata. This has a file of its own because
 * the host component keeps what was swapped, also for the next spec.
 */
describe('the package in the specs of an application', (): void => {
  it('works with every part overridden', async (): Promise<void> => {
    TestBed.overrideDirective(FormDirective, { set: {} })
      .overrideComponent(InputChipsComponent, {
        set: { template: 'No chips' },
      })
      .overrideComponent(InputDropdownComponent, {
        set: { template: 'No dropdown' },
      })
      .overrideComponent(InputDropdownOptionGroupComponent, {
        set: { template: '' },
      })
      .overrideComponent(InputRadioComponent, {
        set: { template: 'No radio' },
      });
    const { component, host }: Rendered<TestHost> = await render(TestHost);

    expect(getText(queryElement(host, 'pro-input-chips', HTMLElement))).toBe(
      'No chips',
    );
    expect(getText(queryElement(host, 'pro-input-dropdown', HTMLElement))).toBe(
      'No dropdown',
    );
    expect(getText(queryElement(host, 'pro-input-radio', HTMLElement))).toBe(
      'No radio',
    );
    expect(component.scrollToFirstInvalidControl()).toBeNull();
  });
});
