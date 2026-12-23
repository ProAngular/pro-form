import { defineConfig } from 'vitest/config';

// `ng test` reads this file and adds the Angular build, jsdom and the globals.
export default defineConfig({
  test: {
    // `coverageInclude` is in angular.json, because the builder has to add its
    // own bundles to it. Set here, it would report 0% for every file.
    coverage: {
      enabled: true,
      exclude: [
        // Barrels only pass on exports, and so does the entry of the package.
        'src/**/index.ts',
        'src/app/public/public.ts',
        // The entry point only starts the example application.
        'src/main.ts',
        // A list of providers and an empty list of routes. The build uses them.
        'src/app/app.config.ts',
        'src/app/app.routes.ts',
        // Helpers for the tests, and the tests themselves.
        'src/**/*.testing.ts',
        'src/**/*.spec.ts',
        // Settings without logic.
        'src/vitest.config.ts',
      ],
      reporter: ['text', 'html', 'lcovonly'],
      reportsDirectory: 'coverage/app',
      thresholds: { 100: true },
    },
  },
});
