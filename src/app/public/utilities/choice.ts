/** What a list needs to know about one of its options to show it. */
export interface Choice {
  readonly disabled: boolean;
  readonly text: string;
  readonly value: unknown;
}

/** Tells whether a list would show both choices the same way. */
export function isSameChoice(first: Choice, second: Choice): boolean {
  return (
    first.disabled === second.disabled &&
    first.text === second.text &&
    Object.is(first.value, second.value)
  );
}
