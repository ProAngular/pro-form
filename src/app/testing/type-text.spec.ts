import { typeText } from './type-text';

describe('typeText', (): void => {
  it('changes the text and leaves the field', (): void => {
    const input: HTMLInputElement = document.createElement('input');
    const events: string[] = [];
    for (const name of ['blur', 'input']) {
      input.addEventListener(name, (event: Event): void => {
        events.push(event.type);
      });
    }

    typeText(input, 'Hello');

    expect(input.value).toBe('Hello');
    expect(events).toEqual(['input', 'blur']);
  });
});
