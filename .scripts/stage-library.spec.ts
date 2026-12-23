import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { type StageLibraryOptions, stageLibrary } from './stage-library.ts';

describe('stageLibrary', (): void => {
  let options: StageLibraryOptions;

  function read(file: string): string {
    return readFileSync(join(options.directory, 'staged', file), 'utf8');
  }

  function write(file: string, content: string): void {
    const path: string = join(options.directory, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }

  beforeEach((): void => {
    options = {
      directory: mkdtempSync(join(tmpdir(), 'stage-library-')),
      source: 'src/lib',
      target: 'staged',
    };
  });

  afterEach((): void => {
    rmSync(options.directory, { force: true, recursive: true });
  });

  it('makes the imports of the library relative', (): void => {
    write('src/lib/types.ts', 'export type A = 1;\n');
    write('src/lib/public.ts', "export type { A } from 'src/lib/types';\n");
    write(
      'src/lib/input/input.ts',
      [
        "import { signal } from '@angular/core';",
        "import { A } from 'src/lib/types';",
        "import 'src/lib/input/side-effect';",
        "import { B } from './b';",
        'const lazy = import("src/lib/types");',
        '',
      ].join('\n'),
    );

    stageLibrary(options);

    expect(read('public.ts')).toBe("export type { A } from './types';\n");
    expect(read('input/input.ts')).toBe(
      [
        "import { signal } from '@angular/core';",
        "import { A } from '../types';",
        "import './side-effect';",
        "import { B } from './b';",
        'const lazy = import("../types");',
        '',
      ].join('\n'),
    );
  });

  it('copies the templates and styles, but not the tests', (): void => {
    write('src/lib/input.html', '<p>src/lib/types</p>\n');
    write('src/lib/styles/_field.scss', 'p { margin: 0; }\n');
    write('src/lib/input.spec.ts', '');
    write('src/lib/input.testing.ts', '');

    stageLibrary(options);

    expect(read('input.html')).toBe('<p>src/lib/types</p>\n');
    expect(read('styles/_field.scss')).toBe('p { margin: 0; }\n');
    expect(existsSync(join(options.directory, 'staged/input.spec.ts'))).toBe(
      false,
    );
    expect(existsSync(join(options.directory, 'staged/input.testing.ts'))).toBe(
      false,
    );
  });

  it('removes what an earlier run left behind', (): void => {
    write('src/lib/public.ts', '');
    write('staged/old.ts', '');

    stageLibrary(options);

    expect(existsSync(join(options.directory, 'staged/old.ts'))).toBe(false);
  });

  it('refuses an import from outside the library', (): void => {
    write('src/lib/public.ts', "import { X } from 'src/library/x';\n");

    expect((): void => {
      stageLibrary(options);
    }).toThrow(
      'public.ts imports "src/library/x", which is outside src/lib and would be missing from the package.',
    );
  });
});
