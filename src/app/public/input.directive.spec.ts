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
  NgControl,
  ReactiveFormsModule,
} from '@angular/forms';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';

import { Mock } from 'vitest';

import {
  Rendered,
  expectAccessibleNames,
  mockScrollIntoView,
  queryElement,
  queryElements,
  render,
  settle,
} from 'src/app/testing';

import { InputDatepickerComponent } from './input-datepicker/input-datepicker.component';
import { InputDropdownComponent } from './input-dropdown/input-dropdown.component';
import { InputTextareaComponent } from './input-textarea/input-textarea.component';
import { InputTimepickerComponent } from './input-timepicker/input-timepicker.component';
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
