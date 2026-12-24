import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const GITHUB: string = join(import.meta.dirname, '..', '.github');
const FOLDER: string = join(GITHUB, 'workflows');
const FILES: string[] = readdirSync(FOLDER);

function readLines(file: string): string[] {
  return readFileSync(join(FOLDER, file), 'utf8').split(/\r?\n/);
}

describe('GitHub workflows', (): void => {
  it.each(FILES)(
    'pins every action in %s to a commit',
    (file: string): void => {
      const loose: string[] = readLines(file)
        .filter((line: string): boolean => /\buses:/.test(line))
        .filter(
          (line: string): boolean =>
            !/uses: (?:\.\/\S+|[\w./-]+@[\da-f]{40} # v\d+\.\d+\.\d+)$/.test(
              line,
            ),
        );

      expect(loose).toEqual([]);
    },
  );

  it.each(FILES)('starts %s with read access only', (file: string): void => {
    const lines: string[] = readLines(file);
    const start: number = lines.indexOf('permissions:');

    expect(lines.slice(start, start + 3)).toEqual([
      'permissions:',
      '  contents: read',
      '',
    ]);
  });

  it.each(FILES)(
    'gives no secrets to outside code in %s',
    (file: string): void => {
      expect(readLines(file).join('\n')).not.toMatch(
        /pull_request_target|workflow_run|secrets\./,
      );
    },
  );

  it.each(FILES)('limits the time of every job in %s', (file: string): void => {
    const lines: string[] = readLines(file);
    const endless: string[] = lines.filter(
      (line: string, index: number): boolean =>
        /^ {4}runs-on:/.test(line) &&
        !/^ {4}timeout-minutes: \d+$/.test(lines[index + 1] ?? ''),
    );

    expect(endless).toEqual([]);
  });

  it.each(FILES)(
    'only lets pull requests cancel older runs in %s',
    (file: string): void => {
      const lines: string[] = readLines(file);

      expect(lines.includes('  cancel-in-progress: true')).toBe(
        lines.includes('  pull_request:'),
      );
    },
  );

  it.each(
    FILES.filter((file: string): boolean =>
      readLines(file).includes('  push:'),
    ),
  )('repeats no checks after a merge in %s', (file: string): void => {
    expect(readLines(file).join('\n')).not.toMatch(
      /verify\.yml|npm (?:audit|test)|npm run (?:format|lint|stylelint|test|typecheck)/,
    );
  });

  it.each(FILES)(
    'does not run %s for a push and for its pull request',
    (file: string): void => {
      const lines: string[] = readLines(file);

      expect(
        lines.includes('  push:') && lines.includes('  pull_request:'),
      ).toBe(false);
    },
  );
});

describe('Dependabot', (): void => {
  it('opens no pull requests for new versions', (): void => {
    const config: string = readFileSync(join(GITHUB, 'dependabot.yml'), 'utf8');
    const updates: string[] = config.split('- package-ecosystem:').slice(1);

    expect(updates).not.toEqual([]);
    expect(
      updates.filter(
        (update: string): boolean =>
          !/^ {4}open-pull-requests-limit: 0\r?$/m.test(update),
      ),
    ).toEqual([]);
  });
});
