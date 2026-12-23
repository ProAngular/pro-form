/**
 * Finds an element and checks its type, so a spec needs no cast. It throws when
 * nothing matches, which fails the test at the line that asked for the element.
 */
export function queryElement<T extends Element>(
  root: ParentNode,
  selector: string,
  type: new () => T,
): T {
  const element: Element | null = root.querySelector(selector);

  if (!(element instanceof type)) {
    throw new Error(`No ${type.name} matches "${selector}".`);
  }

  return element;
}
