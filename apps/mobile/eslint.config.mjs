import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { createSharedConfig } from '../../eslint.shared.mjs';
import requireTypedRouteParams from './eslint-rules/require-typed-route-params.mjs';

export default defineConfig(
  { ignores: ['dist', '.expo', 'expo-env.d.ts', 'src/shared/ui/eli/**'] },
  createSharedConfig({
    platform: 'mobile',
    js,
    tseslint,
    reactHooks,
    boundaries,
    globals,
    prettier,
  }),
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { unipie: { rules: { 'require-typed-route-params': requireTypedRouteParams } } },
    rules: { 'unipie/require-typed-route-params': 'error' },
  },
);
