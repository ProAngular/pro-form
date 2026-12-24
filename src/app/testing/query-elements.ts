/**
 * Finds every element that matches, in the order of the page, and checks their
 * type, so a spec needs no cast. The list is empty when nothing matches.
 */
export function queryElements<T extends Element>(
  root: ParentNode,
  selector: string,
  type: new () => T,
): readonly T[] {
  return [...root.querySelectorAll(selector)].map((element: Element): T => {
    if (!(element instanceof type)) {
      throw new Error(`"${selector}" also matches another type of element.`);
    }

    return element;
  });
}
