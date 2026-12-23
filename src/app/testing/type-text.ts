/** Replaces the text of a field the way a person would, then leaves the field. */
export function typeText(
  field: HTMLInputElement | HTMLTextAreaElement,
  text: string,
): void {
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('blur'));
}
