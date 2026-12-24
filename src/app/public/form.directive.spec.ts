import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { Mock, MockInstance } from 'vitest';

import {
  Rendered,
  mockScrollIntoView,
  queryElement,
  render,
  settle,
} from 'src/app/testing';

import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';

import { FormDirective } from './form.directive';
import { InputCheckboxComponent } from './input-checkbox/input-checkbox.component';
import { InputComponent } from './input/input.component';

interface Controls {
  accept: FormControl<boolean | null>;
  name: FormControl<string>;
}

@Component({
  selector: 'pro-test-host',
  imports: [InputCheckboxComponent, InputComponent, ReactiveFormsModule],
  template: `
    <form [formGroup]="formGroup">
      <pro-input formControlName="name" label="Name" />
      <pro-input-checkbox formControlName="accept" label="Accept" />
    </form>
  `,
})
class TestHost extends FormDirective<Controls> {
  protected override readonly formGroup: FormGroup<Controls> =
    new FormGroup<Controls>({
      accept: new FormControl<boolean | null>(true),
      name: new FormControl<string>('', {
        nonNullable: true,
        validators: [ANGULAR_VALIDATORS.required],
      }),
    });

  public readonly controls: Controls = this.formGroup.controls;

  public get group(): FormGroup<Controls> {
    return this.formGroup;
  }

  public resetForm(): void {
    this.reset();
  }

  public resetGroup(): void {
    this.formGroup.reset();
  }
}

@Component({
  selector: 'pro-test-empty-host',
  template: ``,
})
class EmptyHost extends FormDirective<Controls> {
  protected override readonly formGroup: FormGroup<Controls> =
    new FormGroup<Controls>({
      accept: new FormControl<boolean | null>(null),
      name: new FormControl<string>('', { nonNullable: true }),
    });
}

/** The checkbox comes first on the page, and both inputs are invalid. */
@Component({
  selector: 'pro-test-mixed-host',
  imports: [InputCheckboxComponent, InputComponent, ReactiveFormsModule],
  template: `
    <pro-input-checkbox label="Accept" [formControl]="controls.accept" />
    <pro-input label="Name" [formControl]="controls.name" />
  `,
})
class MixedHost extends FormDirective<Controls> {
  protected override readonly formGroup: FormGroup<Controls> =
    new FormGroup<Controls>({
      accept: new FormControl<boolean | null>(null, [
        ANGULAR_VALIDATORS.required,
      ]),
      name: new FormControl<string>('', {
        nonNullable: true,
        validators: [ANGULAR_VALIDATORS.required],
      }),
    });

  protected readonly controls: Controls = this.formGroup.controls;
}

/** Uses the directive as it is, which leaves it without a form group. */
@Component({
  selector: 'pro-test-groupless-host',
  hostDirectives: [FormDirective],
  template: '',
})
class GrouplessHost {}

interface FormSetup extends Rendered<TestHost> {
  readonly scrollIntoView: Mock;
}

async function setup(): Promise<FormSetup> {
  const scrollIntoView: Mock = mockScrollIntoView();

  return { ...(await render(TestHost)), scrollIntoView };
}

describe('FormDirective', (): void => {
  it('throws when no form group is provided', (): void => {
    expect((): void => {
      TestBed.createComponent(GrouplessHost).detectChanges();
    }).toThrow('You must provide a `FormGroup` to `FormDirective`!');
  });

  describe('reset', (): void => {
    it('leaves a pristine, untouched form alone', async (): Promise<void> => {
      const { component }: FormSetup = await setup();

      const reset: MockInstance<FormGroup<Controls>['reset']> = vi.spyOn(
        component.group,
        'reset',
      );
      component.resetForm();
      expect(reset).not.toHaveBeenCalled();
    });

    it('resets a form the user has changed', async (): Promise<void> => {
      const { component, fixture, host }: FormSetup = await setup();

      component.controls.name.setValue('Cody');
      component.controls.name.markAsDirty();
      component.controls.name.markAsTouched();
      await settle(fixture);

      component.resetForm();
      await settle(fixture);

      expect(component.controls.name.value).toBe('');
      expect(component.group.pristine).toBe(true);
      expect(component.group.untouched).toBe(true);
      expect(queryElement(host, 'input', HTMLInputElement).value).toBe('');
    });
  });

  describe('highlightInvalidControls', (): void => {
    it('marks only the invalid controls as touched', async (): Promise<void> => {
      const { component }: FormSetup = await setup();

      component.highlightInvalidControls();
      expect(component.controls.name.touched).toBe(true);
      expect(component.controls.accept.touched).toBe(false);
    });

    it('throws when the view has no inputs', async (): Promise<void> => {
      const { component }: Rendered<EmptyHost> = await render(EmptyHost);

      expect((): void => {
        component.highlightInvalidControls();
      }).toThrow('No inputs available for highlight!');
    });
  });

  describe('scrollToFirstInvalidControl', (): void => {
    it('scrolls to the first invalid control and returns its label', async (): Promise<void> => {
      const { component, host, scrollIntoView }: FormSetup = await setup();

      const label: null | string = component.scrollToFirstInvalidControl();

      expect(label).toBe('Name');
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(scrollIntoView).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'center',
      });
      expect(scrollIntoView.mock.contexts[0]).toBe(
        host.querySelector('pro-input'),
      );
    });

    it('goes by the order of the page, not by the type of the input', async (): Promise<void> => {
      const scrollIntoView: Mock = mockScrollIntoView();
      const { component, host }: Rendered<MixedHost> = await render(MixedHost);

      expect(component.scrollToFirstInvalidControl()).toBe('Accept');
      expect(scrollIntoView.mock.contexts).toEqual([
        host.querySelector('pro-input-checkbox'),
      ]);
    });

    it('returns null and does not scroll when every control is valid', async (): Promise<void> => {
      const { component, scrollIntoView }: FormSetup = await setup();

      component.controls.name.setValue('Cody');
      expect(component.scrollToFirstInvalidControl()).toBeNull();
      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it('throws when the view has no inputs', async (): Promise<void> => {
      const { component }: Rendered<EmptyHost> = await render(EmptyHost);

      expect((): void => {
        component.scrollToFirstInvalidControl();
      }).toThrow('No form inputs provided to scroll to!');
    });
  });
});
