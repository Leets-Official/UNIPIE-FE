import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { ESLint } from 'eslint';

test('모바일 공통 규칙과 환경 변수 접근을 실제 설정으로 검사해요', async () => {
  const eslint = new ESLint({ cwd: resolve(import.meta.dirname, '..') });
  const filePath = 'src/screens/home/HomeScreen.tsx';
  const valid = [
    'export const url = process.env.EXPO_PUBLIC_API_BASE_URL;',
    'export function status(a: boolean) { return a ? 1 : 0; }',
    'import type { AxiosError } from "axios"; export type ApiError = AxiosError;',
  ];
  for (const source of valid) {
    const [result] = await eslint.lintText(source, { filePath });
    assert.deepEqual(result.messages, []);
  }

  const invalid = [
    [
      'const { env } = process; export const url = env.EXPO_PUBLIC_API_BASE_URL;',
      'no-restricted-syntax',
    ],
    [
      'const { EXPO_PUBLIC_API_BASE_URL } = process.env; export const url = EXPO_PUBLIC_API_BASE_URL;',
      'no-restricted-syntax',
    ],
    ['export const url = process.env["EXPO_PUBLIC_API_BASE_URL"];', 'no-restricted-syntax'],
    [
      'export function status(a: boolean, b: boolean, c: boolean) { return (a ? b : c) ? 1 : 2; }',
      'unipie-shared/no-nested-ternary',
    ],
    [
      'export async function load() { const { default: axios } = await import("axios"); return axios; }',
      'unipie-shared/no-restricted-runtime-imports',
    ],
  ];
  for (const [source, rule] of invalid) {
    const [result] = await eslint.lintText(source, { filePath });
    assert.ok(
      result.messages.some((message) => message.ruleId === rule),
      source,
    );
  }
});
