/** Returns the text of an element on one line. */
export function getText(element: Element): string {
  return element.textContent.replace(/\s+/g, ' ').trim();
}
