import {
  Component,
  Directive,
  Signal,
  Type,
  WritableSignal,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  FormControl,
  NgControl,
  ReactiveFormsModule,
} from '@angular/forms';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';

import { Mock } from 'vitest';

import { InputDatepickerComponent } from './input-datepicker/input-datepicker.component';
import { InputDropdownComponent } from './input-dropdown/input-dropdown.component';
import { InputTextareaComponent } from './input-textarea/input-textarea.component';
import { InputTimepickerComponent } from './input-timepicker/input-timepicker.component';
import { InputDirective } from './input.directive';
import { InputComponent } from './input/input.component';
import {
  mockScrollIntoView,
  namelessControls,
  root,
  select,
  selectAll,
  settle,
} from './pro-form.testing';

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
class BaseHostComponent {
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
class TestHostComponent {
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
class WaitingHostComponent {
  public readonly input: Signal<InputComponent> =
    viewChild.required(InputComponent);
}

describe('InputDirective', (): void => {
  async function create<T>(component: Type<T>): Promise<ComponentFixture<T>> {
    const fixture: ComponentFixture<T> = TestBed.createComponent(component);
    await settle(fixture);

    return fixture;
  }

  describe('without an NgControl', (): void => {
    let base: InputDirective<string>;

    beforeEach((): void => {
      base = TestBed.createComponent(BaseHostComponent).componentInstance.base;
    });

    it('asks for one when the form control is read', (): void => {
      expect((): unknown => base.formControl).toThrow(
        'Input requires a NgControl to be provided.',
      );
    });

    it('has callbacks that do nothing', (): void => {
      expect((): void => {
        base.ngDoCheck();
        base.onChange('');
        base.onTouched();
        base.writeValue('');
      }).not.toThrow();
    });
  });

  describe('while the form control is missing', (): void => {
    let fixture: ComponentFixture<WaitingHostComponent>;

    beforeEach(async (): Promise<void> => {
      fixture = await create(WaitingHostComponent);
    });

    it('shows every input as loading', (): void => {
      expect(selectAll(fixture, 'pro-input-loading')).toHaveLength(5);
      expect(root(fixture).querySelector('mat-label')).toBeNull();
    });

    it('names the input in the error', (): void => {
      expect(
        (): unknown => fixture.componentInstance.input().formControl,
      ).toThrow(`Input "Name" doesn't have a form control!`);
    });
  });

  describe('with a form control', (): void => {
    let fixture: ComponentFixture<TestHostComponent>;
    let host: TestHostComponent;

    beforeEach(async (): Promise<void> => {
      fixture = await create(TestHostComponent);
      host = fixture.componentInstance;
    });

    it('gives every control a name for screen readers', (): void => {
      expect(namelessControls(fixture)).toEqual([]);
    });

    it('shows the hints and keeps the space for them', (): void => {
      expect(selectAll(fixture, 'mat-hint')).toHaveLength(5);
      expect(selectAll(fixture, DYNAMIC)).toHaveLength(0);
    });

    it('takes the hints and the space for them away', async (): Promise<void> => {
      host.hideHint.set(true);
      await settle(fixture);

      expect(selectAll(fixture, 'mat-hint')).toHaveLength(0);
      expect(selectAll(fixture, '.hide-hint')).toHaveLength(5);
      expect(selectAll(fixture, DYNAMIC)).toHaveLength(5);
    });

    it('shows that a parent touched the control', async (): Promise<void> => {
      host.control.setErrors({ required: true });
      host.control.markAsTouched();
      await fixture.whenStable();

      expect(selectAll(fixture, 'mat-error')).toHaveLength(5);
    });

    it('is only required with the validator of Angular', (): void => {
      expect(host.input().isRequired).toBe(false);
    });

    it('scrolls smoothly unless told otherwise', (): void => {
      const scrollIntoView: Mock = mockScrollIntoView();

      host.input().scrollIntoView(undefined);
      expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'smooth' });

      host.input().scrollIntoView({ behavior: 'instant', block: 'center' });
      expect(scrollIntoView).toHaveBeenLastCalledWith({
        behavior: 'instant',
        block: 'center',
      });
      expect(scrollIntoView.mock.contexts[0]).toBe(
        select(fixture, 'pro-input'),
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

    expect(selectAll(await create(TestHostComponent), DYNAMIC)).toHaveLength(5);
  });
});

const DYNAMIC: string = '.mat-mdc-form-field-subscript-dynamic-size';
