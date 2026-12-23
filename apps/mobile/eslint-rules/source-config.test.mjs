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
    'export const mode = { first: "first", second: "second" } as const; export type Mode = (typeof mode)[keyof typeof mode];',
    'export type SortOrder = "asc" | "desc";',
    'export declare enum ExternalStatus { First, Second }',
    'export function status(ready: boolean) { if (ready) { return "ready"; } return "pending"; }',
    'import { Text } from "react-native"; export function HomeScreen({ count }: { count: number }) { return <>{count > 0 && <Text>항목</Text>}</>; }',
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
    ['export enum Mode { First, Second }', 'no-restricted-syntax'],
    ['export const enum Mode { First, Second }', 'no-restricted-syntax'],
    [
      'export function status(ready: boolean) { if (ready) return "ready"; return "pending"; }',
      'curly',
    ],
    [
      'import { Text } from "react-native"; export function HomeScreen({ count }: { count: number }) { return <>{count && <Text>항목</Text>}</>; }',
      'unipie-shared/no-numeric-jsx-guard',
    ],
  ];
  for (const [source, rule] of invalid) {
    const [result] = await eslint.lintText(source, { filePath });
    assert.ok(
      result.messages.some((message) => message.ruleId === rule),
      source,
    );
  }

  const [route] = await eslint.lintText('export enum Mode { First, Second }', {
    filePath: 'src/app/_layout.tsx',
  });
  assert.ok(route.messages.some((message) => message.ruleId === 'no-restricted-syntax'));
});
