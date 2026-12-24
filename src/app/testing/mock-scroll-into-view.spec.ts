import { Mock } from 'vitest';

import { mockScrollIntoView } from './mock-scroll-into-view';

describe('mockScrollIntoView', (): void => {
  it('records which element scrolls', (): void => {
    const scrollIntoView: Mock = mockScrollIntoView();
    const element: HTMLElement = document.createElement('p');

    element.scrollIntoView({ block: 'center' });

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center' });
    expect(scrollIntoView.mock.contexts).toEqual([element]);
  });
});
