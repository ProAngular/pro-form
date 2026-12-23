import { cleanManifest } from './clean-manifest.ts';

describe('cleanManifest', (): void => {
  it('removes the settings for development and keeps the rest', (): void => {
    const manifest: string = JSON.stringify({
      name: 'package',
      engines: { node: '>=24.24.0 <25', npm: '>=12.2.2 <13' },
      packageManager: 'npm@12.2.2',
      allowScripts: { 'esbuild@1.0.0': true },
      'lint-staged': { '*.ts': 'eslint' },
      exports: { '.': './a.mjs' },
    });

    expect(JSON.parse(cleanManifest(manifest))).toEqual({
      name: 'package',
      engines: { node: '>=24.24.0 <25' },
      exports: { '.': './a.mjs' },
    });
  });

  it('writes one field per line and a newline at the end', (): void => {
    expect(cleanManifest('{"name":"package"}')).toBe(
      '{\n  "name": "package"\n}\n',
    );
  });
});
