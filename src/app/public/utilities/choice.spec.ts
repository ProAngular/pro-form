import { Choice, isSameChoice } from './choice';

describe('isSameChoice', (): void => {
  const choice: Choice = { disabled: false, text: 'Alpha', value: 'alpha' };

  it('is the same when nothing is different', (): void => {
    expect(isSameChoice(choice, { ...choice })).toBe(true);
  });

  it.each<Partial<Choice>>([
    { disabled: true },
    { text: 'Beta' },
    { value: 'beta' },
  ])('is another choice with %o', (difference: Partial<Choice>): void => {
    expect(isSameChoice(choice, { ...choice, ...difference })).toBe(false);
  });
});
