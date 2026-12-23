import {
  cpSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

/** Specs and their helpers stay out of the package. */
const TEST_FILE: RegExp = /\.(?:spec|testing)\.ts$/;

/** The path in quotes in `from '...'`, `import '...'` and `import('...')`. */
const IMPORT_PATH: RegExp =
  /(\b(?:from|import)\s*\(?\s*)(['"])(src\/[^'"]+)\2/g;

/** Where the library is, and where its copy goes. Both are folders. */
export interface StageLibraryOptions {
  /** The folder of the project, which `src/...` paths start from. */
  readonly directory: string;
  /** The folder of the library, for example `src/app/public`. */
  readonly source: string;
  /** The folder for the copy. Whatever is in there goes away. */
  readonly target: string;
}

/** Turns `src/app/public/types` into a path that starts at the given file. */
function toRelativePath(
  options: StageLibraryOptions,
  file: string,
  path: string,
): string {
  const source: string = options.source.split(sep).join('/');
  if (!path.startsWith(`${source}/`)) {
    throw new Error(
      `${file} imports "${path}", which is outside ${source} and would be missing from the package.`,
    );
  }

  const result: string = relative(dirname(file), path.slice(source.length + 1))
    .split(sep)
    .join('/');

  return result.startsWith('.') ? result : `./${result}`;
}

/**
 * Copies the library to a folder that Angular's library builder can build.
 *
 * The builder takes every import that does not start with a dot for another
 * package and leaves it as it is, so `src/app/public/types` would end up in the
 * published files, where nobody can resolve it. The copy has relative imports
 * instead.
 */
export function stageLibrary(options: StageLibraryOptions): void {
  const source: string = join(options.directory, options.source);
  const target: string = join(options.directory, options.target);

  rmSync(target, { force: true, recursive: true });
  cpSync(source, target, {
    filter: (path: string): boolean => !TEST_FILE.test(path),
    recursive: true,
  });

  for (const name of readdirSync(target, {
    encoding: 'utf8',
    recursive: true,
  })) {
    if (name.endsWith('.ts')) {
      const file: string = join(target, name);
      const code: string = readFileSync(file, 'utf8').replace(
        IMPORT_PATH,
        (_match: string, start: string, quote: string, path: string): string =>
          `${start}${quote}${toRelativePath(options, name, path)}${quote}`,
      );
      writeFileSync(file, code);
    }
  }
}
