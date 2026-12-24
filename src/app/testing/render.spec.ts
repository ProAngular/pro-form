import { Component, WritableSignal, signal } from '@angular/core';

import { Rendered, render } from './render';
import { settle } from './settle';

@Component({ selector: 'pro-test-example', template: '{{ text() }}' })
class Example {
  public readonly text: WritableSignal<string> = signal<string>('Before');
}

describe('render', (): void => {
  it('returns the component and its element on the page', async (): Promise<void> => {
    const { component, fixture, host }: Rendered<Example> =
      await render(Example);
    expect(host.textContent).toBe('Before');

    component.text.set('After');
    await settle(fixture);
    expect(host.textContent).toBe('After');
  });
});
