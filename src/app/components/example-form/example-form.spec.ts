import { ComponentFixture } from '@angular/core/testing';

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
} from 'src/app/testing';

import { ExampleForm } from './example-form';
import { formGroupExample } from './form-group';

interface FormSetup extends Rendered<ExampleForm> {
  readonly scrollIntoView: Mock;
}

async function setup(): Promise<FormSetup> {
  const scrollIntoView: Mock = mockScrollIntoView();

  return { ...(await render(ExampleForm)), scrollIntoView };
}

function button(host: HTMLElement, label: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = queryElements(
    host,
    '.form-buttons button',
    HTMLButtonElement,
  ).find((element: HTMLButtonElement): boolean => getText(element) === label);
  if (!found) {
    throw new Error(`There is no button "${label}".`);
  }

  return found;
}

async function click(
  fixture: ComponentFixture<ExampleForm>,
  element: HTMLElement,
): Promise<void> {
  element.click();
  await settle(fixture);
}

describe('ExampleForm', (): void => {
  afterEach((): void => {
    formGroupExample.enable();
    formGroupExample.reset();
  });

  it('shows a named input for every control', async (): Promise<void> => {
    const { host }: FormSetup = await setup();

    expect(queryElements(host, 'form > *', HTMLElement)).toHaveLength(
      Object.keys(formGroupExample.controls).length,
    );
    expectAccessibleNames(host);
  });

  it('shows what is wrong with the empty form on submit', async (): Promise<void> => {
    const { fixture, host, scrollIntoView }: FormSetup = await setup();

    await click(fixture, button(host, 'Submit'));

    expect(
      queryElements(host, 'form mat-error', HTMLElement).map(getText),
    ).toContain('Name is required.');
    expect(scrollIntoView.mock.contexts).toEqual([
      queryElement(host, 'form pro-input', HTMLElement),
    ]);
    expect(document.body.textContent).toContain('Form invalid!');
  });

  it('fills the form and submits it', async (): Promise<void> => {
    const { fixture, host }: FormSetup = await setup();

    await click(fixture, button(host, 'Fill'));
    expect(formGroupExample.valid).toBe(true);
    expect(formGroupExample.dirty).toBe(true);
    expect(
      queryElement(host, '.form-values textarea', HTMLTextAreaElement).value,
    ).toContain('"name": "John Doe"');

    await click(fixture, button(host, 'Submit'));
    expect(document.body.textContent).toContain('Form valid!');
    expect(formGroupExample.controls.name.value).toBeNull();
  });

  it('empties the form on reset', async (): Promise<void> => {
    const { fixture, host }: FormSetup = await setup();

    expect(button(host, 'Reset').disabled).toBe(true);

    await click(fixture, button(host, 'Fill'));
    await click(fixture, button(host, 'Reset'));

    expect(formGroupExample.pristine).toBe(true);
    expect(formGroupExample.controls.email.value).toBeNull();
  });

  it('disables and enables the fields', async (): Promise<void> => {
    const { fixture, host }: FormSetup = await setup();

    const toggle: HTMLElement = queryElement(
      host,
      '.toggle-fields-checkbox input',
      HTMLElement,
    );

    await click(fixture, toggle);
    expect(formGroupExample.disabled).toBe(true);
    expect(button(host, 'Fill').disabled).toBe(true);

    await click(fixture, toggle);
    expect(formGroupExample.enabled).toBe(true);
  });

  it('hides the hints', async (): Promise<void> => {
    const { fixture, host }: FormSetup = await setup();

    expect(queryElements(host, 'form mat-hint', HTMLElement)).not.toHaveLength(
      0,
    );

    await click(
      fixture,
      queryElement(host, '.toggle-hide-hints-checkbox input', HTMLElement),
    );

    expect(
      queryElements(host, 'form .mat-mdc-form-field mat-hint', HTMLElement),
    ).toHaveLength(0);
  });
});
