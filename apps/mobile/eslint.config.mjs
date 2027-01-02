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
    files: ['src/app/_layout.tsx'],
    rules: {
      // Metro가 루트에서 폰트 파일을 정적 에셋으로 번들링할 수 있게 해요.
      '@typescript-eslint/no-require-imports': [
        'error',
        { allow: ['^pretendard/dist/public/variable/PretendardVariable\\.ttf$'] },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { unipie: { rules: { 'require-typed-route-params': requireTypedRouteParams } } },
    rules: { 'unipie/require-typed-route-params': 'error' },
  },
);
