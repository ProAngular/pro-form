import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { getContrast } from 'src/app/testing';

interface Pairing {
  background: string;
  foreground: string;
}

/** WCAG AA for text. */
const MINIMUM: number = 4.5;

const PAIRINGS: Pairing[] = [
  { background: 'background', foreground: 'text' },
  { background: 'brand', foreground: 'on-brand' },
];

function readPartial(name: string): string {
  return readFileSync(
    join(process.cwd(), 'src', 'app', 'styles', `_${name}.scss`),
    'utf8',
  );
}

/** Reads the tokens of one theme from the styles, so the two cannot differ. */
function readTheme(position: 0 | 1): Map<string, string> {
  const colors: Map<string, string> = new Map<string, string>(
    [...readPartial('colors').matchAll(/^\$([\w-]+): (#[\da-f]+);$/gm)].map(
      ([, name = '', color = '']: RegExpExecArray): [string, string] => [
        name,
        color,
      ],
    ),
  );

  return new Map<string, string>(
    [
      ...readPartial('theme').matchAll(
        /--color-([\w-]+): light-dark\(\s*#\{colors\.\$([\w-]+)\},\s*#\{colors\.\$([\w-]+)\}\s*\);/g,
      ),
    ].map(([, token = '', ...names]: RegExpExecArray): [string, string] => [
      token,
      colors.get(names[position] ?? '') ?? '',
    ]),
  );
}

describe.each([
  { position: 0 as const, theme: 'light' },
  { position: 1 as const, theme: 'dark' },
])('$theme theme', ({ position }: { position: 0 | 1 }): void => {
  it.each(PAIRINGS)(
    'has enough contrast for $foreground on $background',
    ({ background, foreground }: Pairing): void => {
      const theme: Map<string, string> = readTheme(position);

      expect(
        getContrast(theme.get(foreground) ?? '', theme.get(background) ?? ''),
      ).toBeGreaterThanOrEqual(MINIMUM);
    },
  );

  it('has a pairing for every token', (): void => {
    const tested: Set<string> = new Set<string>(
      PAIRINGS.flatMap(({ background, foreground }: Pairing): string[] => [
        background,
        foreground,
      ]),
    );

    expect([...readTheme(position).keys()].sort()).toEqual([...tested].sort());
  });
});
