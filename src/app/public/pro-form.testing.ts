import { ComponentFixture } from '@angular/core/testing';

import { computeAccessibleName } from 'dom-accessibility-api';
import { Mock } from 'vitest';

/** What people can use with a mouse, a keyboard or a screen reader. */
const CONTROLS: string =
  'a[href], button, input, mat-chip-listbox, mat-radio-group, mat-select, textarea';

/** Collapsed text of the first `mat-error`, or `null` when none is shown. */
export function errorText(fixture: ComponentFixture<unknown>): null | string {
  const element: Element | null = root(fixture).querySelector('mat-error');

  return element ? textOf(element) : null;
}

/** The controls that a screen reader has no name for. There should be none. */
export function namelessControls(
  fixture: ComponentFixture<unknown>,
): readonly string[] {
  return selectAll(fixture, CONTROLS)
    .filter((control: HTMLElement): boolean => !computeAccessibleName(control))
    .map((control: HTMLElement): string => control.outerHTML);
}

/**
 * jsdom has no `scrollIntoView()`, so a spec that scrolls has to add one. Every
 * spec file runs on its own page, so there is nothing to put back.
 */
export function mockScrollIntoView(): Mock {
  const scrollIntoView: Mock = vi.fn();
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
  });

  return scrollIntoView;
}

/** The host element of a fixture. */
export function root(fixture: ComponentFixture<unknown>): HTMLElement {
  const element: unknown = fixture.nativeElement;
  if (!(element instanceof HTMLElement)) {
    throw new Error('The fixture has no HTML element.');
  }

  return element;
}

/** Find an element inside the fixture or fail the spec loudly. */
export function select<T extends Element = HTMLElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
): T {
  const element: null | T = root(fixture).querySelector<T>(selector);
  if (!element) {
    throw new Error(`No element matches "${selector}".`);
  }

  return element;
}

/** Every element inside the fixture that matches, in the order of the page. */
export function selectAll<T extends Element = HTMLElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
): readonly T[] {
  return Array.from(root(fixture).querySelectorAll<T>(selector));
}

/** Run change detection, let pending work finish, then run it once more. */
export async function settle(
  fixture: ComponentFixture<unknown>,
): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

/** The text of an element on one line. */
export function textOf(element: Element): string {
  return (element.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** Dispatch a native `input` event after setting the value of a field. */
export function typeInto(
  field: HTMLInputElement | HTMLTextAreaElement,
  value: string,
): void {
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}
