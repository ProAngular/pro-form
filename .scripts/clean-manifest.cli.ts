import { readFileSync, writeFileSync } from 'node:fs';

import { cleanManifest } from './clean-manifest.ts';

const MANIFEST: string = 'dist/npm/package.json';

writeFileSync(MANIFEST, cleanManifest(readFileSync(MANIFEST, 'utf8')));
