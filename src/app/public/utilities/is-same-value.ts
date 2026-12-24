/**
 * Compares two values by what they hold, so an option that is an object still
 * matches a copy of it in the form control.
 */
export function isSameValue(first: unknown, second: unknown): boolean {
  return first === second || JSON.stringify(first) === JSON.stringify(second);
}
