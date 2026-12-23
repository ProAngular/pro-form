import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { Mock, MockInstance } from 'vitest';

import { ANGULAR_VALIDATORS } from 'src/app/public/utilities/angular-validators';

import { FormDirective } from './form.directive';
import { InputCheckboxComponent } from './input-checkbox/input-checkbox.component';
import { InputComponent } from './input/input.component';
import { mockScrollIntoView, root, select, settle } from './pro-form.testing';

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
class TestHostComponent extends FormDirective<Controls> {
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
class EmptyHostComponent extends FormDirective<Controls> {
  protected override readonly formGroup: FormGroup<Controls> =
    new FormGroup<Controls>({
      accept: new FormControl<boolean | null>(null),
      name: new FormControl<string>('', { nonNullable: true }),
    });
}

/** Uses the directive as it is, which leaves it without a form group. */
@Component({
  selector: 'pro-test-groupless-host',
  hostDirectives: [FormDirective],
  template: '',
})
class GrouplessHostComponent {}

describe('FormDirective', (): void => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let scrollIntoView: Mock;

  beforeEach(async (): Promise<void> => {
    scrollIntoView = mockScrollIntoView();

    TestBed.configureTestingModule({
      imports: [TestHostComponent, EmptyHostComponent],
    });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  it('throws when no form group is provided', (): void => {
    expect((): void => {
      TestBed.createComponent(GrouplessHostComponent).detectChanges();
    }).toThrow('You must provide a `FormGroup` to `FormDirective`!');
  });

  describe('reset', (): void => {
    it('leaves a pristine, untouched form alone', (): void => {
      const reset: MockInstance<FormGroup<Controls>['reset']> = vi.spyOn(
        host.group,
        'reset',
      );
      host.resetForm();
      expect(reset).not.toHaveBeenCalled();
    });

    it('resets a form the user has changed', async (): Promise<void> => {
      host.controls.name.setValue('Cody');
      host.controls.name.markAsDirty();
      host.controls.name.markAsTouched();
      await settle(fixture);

      host.resetForm();
      await settle(fixture);

      expect(host.controls.name.value).toBe('');
      expect(host.group.pristine).toBe(true);
      expect(host.group.untouched).toBe(true);
      expect(select<HTMLInputElement>(fixture, 'input').value).toBe('');
    });
  });

  describe('highlightInvalidControls', (): void => {
    it('marks only the invalid controls as touched', (): void => {
      host.highlightInvalidControls();
      expect(host.controls.name.touched).toBe(true);
      expect(host.controls.accept.touched).toBe(false);
    });

    it('throws when the view has no inputs', async (): Promise<void> => {
      const empty: ComponentFixture<EmptyHostComponent> =
        TestBed.createComponent(EmptyHostComponent);
      await settle(empty);
      expect((): void => {
        empty.componentInstance.highlightInvalidControls();
      }).toThrow('No inputs available for highlight!');
    });
  });

  describe('scrollToFirstInvalidControl', (): void => {
    it('scrolls to the first invalid control and returns its label', (): void => {
      const label: null | string = host.scrollToFirstInvalidControl();

      expect(label).toBe('Name');
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(scrollIntoView).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'center',
      });
      expect(scrollIntoView.mock.contexts[0]).toBe(
        root(fixture).querySelector('pro-input'),
      );
    });

    it('returns null and does not scroll when every control is valid', (): void => {
      host.controls.name.setValue('Cody');
      expect(host.scrollToFirstInvalidControl()).toBeNull();
      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it('throws when the view has no inputs', async (): Promise<void> => {
      const empty: ComponentFixture<EmptyHostComponent> =
        TestBed.createComponent(EmptyHostComponent);
      await settle(empty);
      expect((): void => {
        empty.componentInstance.scrollToFirstInvalidControl();
      }).toThrow('No form inputs provided to scroll to!');
    });
  });
});
