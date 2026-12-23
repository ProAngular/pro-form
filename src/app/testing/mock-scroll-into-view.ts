import { Mock } from 'vitest';

/**
 * Adds a mock of `scrollIntoView()`, which jsdom does not have. Every spec file
 * runs on its own page, so there is nothing to put back.
 */
export function mockScrollIntoView(): Mock {
  const scrollIntoView: Mock = vi.fn();
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
  });

  return scrollIntoView;
}
