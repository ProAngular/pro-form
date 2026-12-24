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

/** Creates a project with the given files, which goes away after the test. */
function setup(files: Record<string, string>): StageLibraryOptions {
  const directory: string = mkdtempSync(join(tmpdir(), 'stage-library-'));
  onTestFinished((): void => {
    rmSync(directory, { force: true, recursive: true });
  });

  for (const [file, content] of Object.entries(files)) {
    const path: string = join(directory, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }

  return { directory, source: 'src/lib', target: 'staged' };
}

function read(options: StageLibraryOptions, file: string): string {
  return readFileSync(join(options.directory, 'staged', file), 'utf8');
}

describe('stageLibrary', (): void => {
  it('makes the imports of the library relative', (): void => {
    const options: StageLibraryOptions = setup({
      'src/lib/types.ts': 'export type A = 1;\n',
      'src/lib/public.ts': "export type { A } from 'src/lib/types';\n",
      'src/lib/input/input.ts': [
        "import { signal } from '@angular/core';",
        "import { A } from 'src/lib/types';",
        "import 'src/lib/input/side-effect';",
        "import { B } from './b';",
        'const lazy = import("src/lib/types");',
        '',
      ].join('\n'),
    });

    stageLibrary(options);

    expect(read(options, 'public.ts')).toBe(
      "export type { A } from './types';\n",
    );
    expect(read(options, 'input/input.ts')).toBe(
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
    const options: StageLibraryOptions = setup({
      'src/lib/input.html': '<p>src/lib/types</p>\n',
      'src/lib/styles/_field.scss': 'p { margin: 0; }\n',
      'src/lib/input.spec.ts': '',
    });

    stageLibrary(options);

    expect(read(options, 'input.html')).toBe('<p>src/lib/types</p>\n');
    expect(read(options, 'styles/_field.scss')).toBe('p { margin: 0; }\n');
    expect(existsSync(join(options.directory, 'staged/input.spec.ts'))).toBe(
      false,
    );
  });

  it('removes what an earlier run left behind', (): void => {
    const options: StageLibraryOptions = setup({
      'src/lib/public.ts': '',
      'staged/old.ts': '',
    });

    stageLibrary(options);

    expect(existsSync(join(options.directory, 'staged/old.ts'))).toBe(false);
  });

  it('refuses an import from outside the library', (): void => {
    const options: StageLibraryOptions = setup({
      'src/lib/public.ts': "import { X } from 'src/library/x';\n",
    });

    expect((): void => {
      stageLibrary(options);
    }).toThrow(
      'public.ts imports "src/library/x", which is outside src/lib and would be missing from the package.',
    );
  });
});
