import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { getHost } from './get-host';
import { settle } from './settle';

/** A component on the page, with what a spec needs to work with it. */
export interface Rendered<T> {
  readonly component: T;
  readonly fixture: ComponentFixture<T>;
  readonly host: HTMLElement;
}

/** Creates a component and waits until it is on the page. */
export async function render<T>(type: Type<T>): Promise<Rendered<T>> {
  const fixture: ComponentFixture<T> = TestBed.createComponent(type);
  await settle(fixture);

  return {
    component: fixture.componentInstance,
    fixture,
    host: getHost(fixture),
  };
}
