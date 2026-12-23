import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { createSharedConfig } from '../../eslint.shared.mjs';
import noManualMemoization from './eslint-rules/no-manual-memoization.mjs';

export default defineConfig(
  { ignores: ['dist', 'src/application/routeTree.gen.ts', 'src/shared/ui/eli/**'] },
  createSharedConfig({ platform: 'web', js, tseslint, reactHooks, boundaries, globals }),
  {
    files: ['ssr/server/**/*.ts'],
    languageOptions: { globals: globals.node },
    rules: {
      'unipie-shared/no-restricted-runtime-imports': [
        'error',
        { axios: true, nodeRelativeExtensions: true },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'ssr/**/*.{ts,tsx}'],
    ignores: ['ssr/server/**', 'ssr/rendering/**', 'ssr/entry-server.tsx'],
    rules: {
      'unipie-shared/no-restricted-runtime-imports': ['error', { axios: true, nodeBuiltins: true }],
    },
  },
  {
    files: ['src/shared/api/**/*.{ts,tsx}'],
    rules: {
      'unipie-shared/no-restricted-runtime-imports': ['error', { nodeBuiltins: true }],
    },
  },
  {
    files: ['ssr/shared/**/*.ts'],
    rules: {
      'unipie-shared/no-restricted-runtime-imports': [
        'error',
        { axios: true, nodeBuiltins: true, nodeRelativeExtensions: true },
      ],
    },
  },
  {
    files: ['ssr/{server,shared}/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: 'Program', message: 'Node.js에서 직접 실행하는 SSR 코드는 .ts로 작성해요.' },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'ssr/**/*.{ts,tsx}'],
    ignores: ['ssr/server/**'],
    plugins: { unipie: { rules: { 'no-manual-memoization': noManualMemoization } } },
    rules: { 'unipie/no-manual-memoization': 'error' },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'ssr/**/*.{ts,tsx}'],
    ignores: ['ssr/server/**'],
    ...reactRefresh.configs.vite,
  },
  {
    files: ['src/routes/**/*.{ts,tsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  prettier,
);
