import { Component } from '@angular/core';

import { Rendered, getText, queryElement, render } from 'src/app/testing';

import { Body } from './body';

@Component({
  imports: [Body],
  selector: 'pro-test-host',
  template: '<pro-body>Content</pro-body>',
})
class TestHost {}

describe('Body', (): void => {
  it('shows its content', async (): Promise<void> => {
    const { host }: Rendered<TestHost> = await render(TestHost);

    expect(getText(queryElement(host, 'pro-body', HTMLElement))).toBe(
      'Content',
    );
  });
});
