// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['eslint.config.js'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['test/**/*.mts'],
    rules: {
      // node:test's `test()` is fire-and-forget by design — the runner tracks
      // the returned promise itself, so leaving it unawaited is correct here.
      '@typescript-eslint/no-floating-promises': 'off',
    },
  },
  {
    ignores: ['dist/', 'node_modules/'],
  },
);
