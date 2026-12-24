import { getText } from './get-text';

/** Returns the text of the first `mat-error`, or `null` when there is none. */
export function getErrorText(root: ParentNode): null | string {
  const element: Element | null = root.querySelector('mat-error');

  return element && getText(element);
}
