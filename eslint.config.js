import { createConfig } from '@proangular/eslint-config';
import { defineConfig } from 'eslint/config';

export default defineConfig(createConfig({ prefix: 'pro' }), {
  files: [
    'src/app/public/input-checkbox/input-checkbox.component.ts',
    'src/app/public/input-toggle/input-toggle.component.ts',
  ],
  rules: {
    // Applications already listen to `(change)` on these two inputs, so the
    // output keeps the name of the native event.
    // @see https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-output-native.md
    '@angular-eslint/no-output-native': 'off',
  },
});
