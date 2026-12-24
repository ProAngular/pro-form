import {
  Component,
  Directive,
  Signal,
  WritableSignal,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  NgControl,
  ReactiveFormsModule,
} from '@angular/forms';
import { SignalFormControl } from '@angular/forms/signals/compat';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';

import { Mock } from 'vitest';

import {
  Rendered,
  expectAccessibleNames,
  getText,
  mockScrollIntoView,
  queryElement,
  queryElements,
  render,
  settle,
  typeText,
} from 'src/app/testing';

import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';

import { InputCheckboxComponent } from './input-checkbox/input-checkbox.component';
import { InputDatepickerComponent } from './input-datepicker/input-datepicker.component';
import { InputDropdownComponent } from './input-dropdown/input-dropdown.component';
import { InputTextareaComponent } from './input-textarea/input-textarea.component';
import { InputTimepickerComponent } from './input-timepicker/input-timepicker.component';
import { InputToggleComponent } from './input-toggle/input-toggle.component';
import { InputDirective } from './input.directive';
import { InputComponent } from './input/input.component';

/** Marks a field that keeps no space for a hint. */
const DYNAMIC: string = '.mat-mdc-form-field-subscript-dynamic-size';

/** Stands for an `NgControl` that is still waiting for its form control. */
class WaitingControl extends NgControl {
  public readonly control: AbstractControl | null = null;

  public viewToModelUpdate(): void {
    // Nothing to update without a form control.
  }
}

@Directive({
  selector: '[proTestWaiting]',
  providers: [{ provide: NgControl, useClass: WaitingControl }],
})
class WaitingDirective {}

/**
 * The base class on its own, so the specs see it before an input adds anything.
 * The inner list is there because the class is abstract, and the type of a
 * provider only takes a class that is not.
 */
@Component({
  selector: 'pro-test-base',
  providers: [[InputDirective]],
  template: '',
})
class BaseHost {
  public readonly base: InputDirective<string> =
    inject<InputDirective<string>>(InputDirective);
}

@Component({
  selector: 'pro-test-host',
  imports: [
    InputComponent,
    InputDatepickerComponent,
    InputDropdownComponent,
    InputTextareaComponent,
    InputTimepickerComponent,
    ReactiveFormsModule,
  ],
  template: `
    <pro-input
      hint="A hint"
      label="Name"
      [formControl]="control"
      [hideHint]="hideHint()"
    />
    <pro-input-datepicker
      hint="A hint"
      label="Date"
      [formControl]="control"
      [hideHint]="hideHint()"
    />
    <pro-input-dropdown
      hint="A hint"
      label="Choice"
      [formControl]="control"
      [hideHint]="hideHint()"
    />
    <pro-input-textarea
      hint="A hint"
      label="Text"
      [formControl]="control"
      [hideHint]="hideHint()"
    />
    <pro-input-timepicker
      hint="A hint"
      label="Time"
      [formControl]="control"
      [hideHint]="hideHint()"
    />
  `,
})
class TestHost {
  public readonly control: FormControl<null> = new FormControl<null>(null);
  public readonly hideHint: WritableSignal<boolean> = signal<boolean>(false);
  public readonly input: Signal<InputComponent> =
    viewChild.required(InputComponent);
}

@Component({
  selector: 'pro-test-waiting-host',
  imports: [
    InputComponent,
    InputDatepickerComponent,
    InputDropdownComponent,
    InputTextareaComponent,
    InputTimepickerComponent,
    WaitingDirective,
  ],
  template: `
    <pro-input label="Name" proTestWaiting />
    <pro-input-datepicker label="Date" proTestWaiting />
    <pro-input-dropdown label="Choice" proTestWaiting />
    <pro-input-textarea label="Text" proTestWaiting />
    <pro-input-timepicker label="Time" proTestWaiting />
  `,
})
class WaitingHost {
  public readonly input: Signal<InputComponent> =
    viewChild.required(InputComponent);
}

interface Controls {
  accept: FormControl<boolean | null>;
  name: FormControl<string>;
  notify: FormControl<boolean | null>;
}

function createGroup(name: string): FormGroup<Controls> {
  return new FormGroup<Controls>({
    accept: new FormControl<boolean | null>(null, [
      ANGULAR_VALIDATORS.required,
    ]),
    name: new FormControl<string>(name, { nonNullable: true }),
    notify: new FormControl<boolean | null>(null, [
      ANGULAR_VALIDATORS.required,
    ]),
  });
}

/** Shows one form and then another one with the same inputs. */
@Component({
  selector: 'pro-test-group-host',
  imports: [
    InputCheckboxComponent,
    InputComponent,
    InputToggleComponent,
    ReactiveFormsModule,
  ],
  template: `
    <form [formGroup]="group()">
      <pro-input formControlName="name" label="Name" />
      <pro-input-checkbox
        formControlName="accept"
        label="Accept"
        (change)="changes.push($event)"
      />
      <pro-input-toggle
        formControlName="notify"
        label="Notify"
        (change)="changes.push($event)"
      />
    </form>
  `,
})
class GroupHost {
  public readonly changes: boolean[] = [];
  public readonly first: FormGroup<Controls> = createGroup('First');
  public readonly group: WritableSignal<FormGroup<Controls>> = signal<
    FormGroup<Controls>
  >(this.first);
  public readonly second: FormGroup<Controls> = createGroup('Second');
}

@Component({
  selector: 'pro-test-signal-host',
  imports: [InputComponent, ReactiveFormsModule],
  template: `
    <form [formGroup]="group">
      <pro-input formControlName="name" label="Name" />
    </form>
  `,
})
class SignalHost {
  public readonly control: SignalFormControl<string> =
    new SignalFormControl<string>('Before');

  public readonly group: FormGroup<{ name: SignalFormControl<string> }> =
    new FormGroup<{ name: SignalFormControl<string> }>({ name: this.control });
}

@Component({
  selector: 'pro-test-id-host',
  imports: [InputComponent, InputTextareaComponent, ReactiveFormsModule],
  template: `
    <pro-input id="count" label="Count" [formControl]="control" />
    <pro-input-textarea id="notes" label="Notes" [formControl]="control" />
  `,
})
class IdHost {
  public readonly control: FormControl<null> = new FormControl<null>(null);
}

function setupBase(): BaseHost {
  return TestBed.createComponent(BaseHost).componentInstance;
}

describe('InputDirective', (): void => {
  describe('without an NgControl', (): void => {
    it('asks for one when the form control is read', (): void => {
      const { base }: BaseHost = setupBase();

      expect((): unknown => base.formControl).toThrow(
        'Input requires a NgControl to be provided.',
      );
    });

    it('has callbacks that do nothing', (): void => {
      const { base }: BaseHost = setupBase();

      expect((): void => {
        base.ngDoCheck();
        base.onChange('');
        base.onTouched();
        base.writeValue('');
      }).not.toThrow();
    });
  });

  describe('while the form control is missing', (): void => {
    it('shows every input as loading', async (): Promise<void> => {
      const { host }: Rendered<WaitingHost> = await render(WaitingHost);

      expect(
        queryElements(host, 'pro-input-loading', HTMLElement),
      ).toHaveLength(5);
      expect(host.querySelector('mat-label')).toBeNull();
    });

    it('names the input in the error', async (): Promise<void> => {
      const { component }: Rendered<WaitingHost> = await render(WaitingHost);

      expect((): unknown => component.input().formControl).toThrow(
        `Input "Name" doesn't have a form control!`,
      );
    });
  });

  describe('with a form control', (): void => {
    it('shows the hints and keeps the space for them', async (): Promise<void> => {
      const { host }: Rendered<TestHost> = await render(TestHost);

      expect(queryElements(host, 'mat-hint', HTMLElement)).toHaveLength(5);
      expect(queryElements(host, DYNAMIC, HTMLElement)).toHaveLength(0);
      expectAccessibleNames(host);
    });

    it('takes the hints and the space for them away', async (): Promise<void> => {
      const { component, fixture, host }: Rendered<TestHost> =
        await render(TestHost);

      component.hideHint.set(true);
      await settle(fixture);

      expect(queryElements(host, 'mat-hint', HTMLElement)).toHaveLength(0);
      expect(queryElements(host, '.hide-hint', HTMLElement)).toHaveLength(5);
      expect(queryElements(host, DYNAMIC, HTMLElement)).toHaveLength(5);
    });

    it('shows that a parent touched the control', async (): Promise<void> => {
      const { component, fixture, host }: Rendered<TestHost> =
        await render(TestHost);

      component.control.setErrors({ required: true });
      component.control.markAsTouched();
      await fixture.whenStable();

      expect(queryElements(host, 'mat-error', HTMLElement)).toHaveLength(5);
    });

    it('is only required with the validator of Angular', async (): Promise<void> => {
      const { component }: Rendered<TestHost> = await render(TestHost);

      expect(component.input().isRequired).toBe(false);
    });

    it('scrolls smoothly unless told otherwise', async (): Promise<void> => {
      const { component, host }: Rendered<TestHost> = await render(TestHost);

      const scrollIntoView: Mock = mockScrollIntoView();

      component.input().scrollIntoView(undefined);
      expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'smooth' });

      component
        .input()
        .scrollIntoView({ behavior: 'instant', block: 'center' });
      expect(scrollIntoView).toHaveBeenLastCalledWith({
        behavior: 'instant',
        block: 'center',
      });
      expect(scrollIntoView.mock.contexts[0]).toBe(
        queryElement(host, 'pro-input', HTMLElement),
      );
    });
  });

  it('says that a value is invalid when it has no text for the error', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<TestHost> =
      await render(TestHost);
    component.control.setErrors({ other: true });
    component.control.markAsTouched();
    await settle(fixture);

    expect(queryElements(host, 'mat-error', HTMLElement).map(getText)).toEqual([
      'Name is invalid.',
      'Date is invalid.',
      'Choice is invalid.',
      'Text is invalid.',
      'Time is invalid.',
    ]);
  });

  it('has no title for a hint that is not there', async (): Promise<void> => {
    const { host }: Rendered<GroupHost> = await render(GroupHost);

    expect(host.querySelector('[title="null"]')).toBeNull();
  });

  it('works with a form control that is made of signals', async (): Promise<void> => {
    const { component, host }: Rendered<SignalHost> = await render(SignalHost);
    const input: HTMLInputElement = queryElement(
      host,
      'input',
      HTMLInputElement,
    );
    expect(input.value).toBe('Before');

    typeText(input, 'After');
    expect(component.control.value).toBe('After');
  });

  it('leaves the id to the native element', async (): Promise<void> => {
    const { host }: Rendered<IdHost> = await render(IdHost);

    expect(
      queryElements(host, '#count, #notes', HTMLElement).map(
        (element: HTMLElement): string => element.localName,
      ),
    ).toEqual(['input', 'textarea']);
  });

  describe('when the form changes to another group', (): void => {
    it('shows and changes the value of the new group', async (): Promise<void> => {
      const { component, fixture, host }: Rendered<GroupHost> =
        await render(GroupHost);
      const input: HTMLInputElement = queryElement(
        host,
        'input[type="text"]',
        HTMLInputElement,
      );
      component.group.set(component.second);
      await settle(fixture);
      expect(input.value).toBe('Second');

      typeText(input, 'Typed');
      expect(component.second.controls.name.value).toBe('Typed');
      expect(component.first.controls.name.value).toBe('First');
    });

    it.each([
      ['checkbox', 'mat-checkbox input', 'accept' as const],
      ['toggle', 'mat-slide-toggle button', 'notify' as const],
    ])(
      'follows the new control of a %s',
      async (
        _name: string,
        selector: string,
        control: 'accept' | 'notify',
      ): Promise<void> => {
        const { component, fixture, host }: Rendered<GroupHost> =
          await render(GroupHost);
        component.group.set(component.second);
        await settle(fixture);
        expect(component.changes).toEqual([]);

        const element: HTMLElement = queryElement(host, selector, HTMLElement);
        element.click();
        await settle(fixture);
        expect(component.changes).toEqual([true]);

        element.click();
        await settle(fixture);
        expect(component.changes).toEqual([true, false]);
        expect(component.second.controls[control].value).toBeNull();
        expect(component.second.controls[control].invalid).toBe(true);
      },
    );
  });

  it('follows the subscript sizing of the application', async (): Promise<void> => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
          useValue: { subscriptSizing: 'dynamic' },
        },
      ],
    });

    const { host }: Rendered<TestHost> = await render(TestHost);

    expect(queryElements(host, DYNAMIC, HTMLElement)).toHaveLength(5);
  });
});
