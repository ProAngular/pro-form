/**
 * Settings that only matter while developing this repository. `npm` is the
 * version in `engines`, which would warn everybody who installs the package with
 * another npm.
 */
const DEVELOPMENT_FIELDS: readonly string[] = [
  'allowScripts',
  'lint-staged',
  'npm',
  'packageManager',
];

/**
 * Removes the development settings from the `package.json` of the built package,
 * which starts as a copy of the one in the root.
 */
export function cleanManifest(manifest: string): string {
  const cleaned: string = JSON.stringify(
    JSON.parse(manifest),
    (field: string, value: unknown): unknown =>
      DEVELOPMENT_FIELDS.includes(field) ? undefined : value,
    2,
  );

  return `${cleaned}\n`;
}
