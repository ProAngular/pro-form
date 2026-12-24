import { queryElements } from './query-elements';

function setup(): HTMLElement {
  const root: HTMLElement = document.createElement('div');
  root.innerHTML = '<input id="a" /><input id="b" /><p id="c"></p>';

  return root;
}

describe('queryElements', (): void => {
  it('returns every match in the order of the page', (): void => {
    expect(
      queryElements(setup(), 'input', HTMLInputElement).map(
        (input: HTMLInputElement): string => input.id,
      ),
    ).toEqual(['a', 'b']);
  });

  it('returns nothing when nothing matches', (): void => {
    expect(queryElements(setup(), 'button', HTMLButtonElement)).toEqual([]);
  });

  it('throws when an element has another type', (): void => {
    expect((): void => {
      queryElements(setup(), '[id]', HTMLInputElement);
    }).toThrow('"[id]" also matches another type of element.');
  });
});
