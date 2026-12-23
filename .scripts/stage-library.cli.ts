import { stageLibrary } from './stage-library.ts';

stageLibrary({
  directory: process.cwd(),
  source: 'src/app/public',
  target: '.cache/library',
});
