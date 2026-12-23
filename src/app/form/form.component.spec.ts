import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mock } from 'vitest';

import {
  mockScrollIntoView,
  namelessControls,
  select,
  selectAll,
  settle,
  textOf,
} from 'src/app/public/pro-form.testing';

import { formGroupExample } from './form-group-example';
import { FormComponent } from './form.component';

describe('FormComponent', (): void => {
  let fixture: ComponentFixture<FormComponent>;
  let scrollIntoView: Mock;

  function button(label: string): HTMLButtonElement {
    return select<HTMLButtonElement>(fixture, `button[label="${label}"]`);
  }

  async function click(element: HTMLElement): Promise<void> {
    element.click();
    await settle(fixture);
  }

  beforeEach(async (): Promise<void> => {
    scrollIntoView = mockScrollIntoView();
    fixture = TestBed.createComponent(FormComponent);
    await settle(fixture);
  });

  afterEach((): void => {
    formGroupExample.enable();
    formGroupExample.reset();
  });

  it('gives every control a name for screen readers', (): void => {
    expect(namelessControls(fixture)).toEqual([]);
  });

  it('shows what is wrong with the empty form on submit', async (): Promise<void> => {
    await click(button('Submit'));

    expect(selectAll(fixture, 'form mat-error').map(textOf)).toContain(
      'Name is required.',
    );
    expect(scrollIntoView.mock.contexts).toEqual([
      select(fixture, 'form pro-input'),
    ]);
    expect(document.body.textContent).toContain('Form invalid!');
  });

  it('fills the form and submits it', async (): Promise<void> => {
    await click(button('Fill'));
    expect(formGroupExample.valid).toBe(true);
    expect(formGroupExample.dirty).toBe(true);
    expect(
      select<HTMLTextAreaElement>(fixture, '.form-values textarea').value,
    ).toContain('"name": "John Doe"');

    await click(button('Submit'));
    expect(document.body.textContent).toContain('Form valid!');
    expect(formGroupExample.controls.name.value).toBeNull();
  });

  it('empties the form on reset', async (): Promise<void> => {
    expect(button('Reset').disabled).toBe(true);

    await click(button('Fill'));
    await click(button('Reset'));

    expect(formGroupExample.pristine).toBe(true);
    expect(formGroupExample.controls.email.value).toBeNull();
  });

  it('disables and enables the fields', async (): Promise<void> => {
    const toggle: HTMLElement = select(
      fixture,
      '.toggle-fields-checkbox input',
    );

    await click(toggle);
    expect(formGroupExample.disabled).toBe(true);
    expect(button('Fill').disabled).toBe(true);

    await click(toggle);
    expect(formGroupExample.enabled).toBe(true);
  });

  it('hides the hints', async (): Promise<void> => {
    expect(selectAll(fixture, 'form mat-hint')).not.toHaveLength(0);

    await click(select(fixture, '.toggle-hide-hints-checkbox input'));

    expect(
      selectAll(fixture, 'form .mat-mdc-form-field mat-hint'),
    ).toHaveLength(0);
  });
});
