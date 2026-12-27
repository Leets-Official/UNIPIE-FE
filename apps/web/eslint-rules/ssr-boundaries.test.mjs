import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { ESLint } from 'eslint';
import ts from 'typescript';

test('SSR 폴더를 확장해도 공통 규칙과 실행 환경 경계를 유지해요', async (t) => {
  const project = resolve(import.meta.dirname, '..');
  const root = await realpath(await mkdtemp(join(tmpdir(), 'unipie-ssr-lint-')));
  t.after(() => rm(root, { recursive: true, force: true }));

  // 실제 소스와 개발 서버에 영향 없이 새 파일을 포함한 저장소 구조를 검증해요.
  const web = join(root, 'apps/web');
  await mkdir(join(web, 'eslint-rules'), { recursive: true });
  await mkdir(join(web, 'ssr/server'), { recursive: true });
  await mkdir(join(root, 'eslint-rules'), { recursive: true });
  await symlink(join(project, 'node_modules'), join(web, 'node_modules'), 'junction');
  await copyFile(resolve(project, '../../eslint.shared.mjs'), join(root, 'eslint.shared.mjs'));
  await copyFile(
    resolve(project, '../../eslint-rules/source-rules.mjs'),
    join(root, 'eslint-rules/source-rules.mjs'),
  );
  await copyFile(join(project, 'eslint.config.mjs'), join(web, 'eslint.config.mjs'));
  await copyFile(join(project, 'tsconfig.json'), join(web, 'tsconfig.json'));
  await copyFile(join(project, 'ssr/server/tsconfig.json'), join(web, 'ssr/server/tsconfig.json'));
  await writeFile(join(web, 'package.json'), '{"type":"module"}');
  await copyFile(
    join(project, 'eslint-rules/no-manual-memoization.mjs'),
    join(web, 'eslint-rules/no-manual-memoization.mjs'),
  );

  const files = {
    'src/application/AppProviders.tsx': 'export function AppProviders() { return null; }',
    'src/application/ExtraProvider.tsx':
      'import { AppProviders } from "./AppProviders"; export function ExtraProvider() { return <AppProviders />; }',
    'src/application/router.tsx': 'export function createAppRouter() {}',
    'src/pages/home/HomePage.tsx':
      'export function HomePage({ count, ready }: { count: number; ready: boolean }) { if (!ready) { return null; } return <>{count > 0 && <span />}</>; }',
    'src/layouts/CommonLayout.tsx': 'export function CommonLayout() { return <main />; }',
    'src/routes/index.tsx':
      'import { CommonLayout } from "@/layouts/CommonLayout"; export const Route = { component: CommonLayout };',
    'ssr/formatHtml.ts': 'export function formatHtml(html: string) { return html.trim(); }',
    'ssr/entry-client.tsx': 'import { formatHtml } from "./formatHtml"; void formatHtml;',
    'ssr/entry-server.tsx': 'export function render() {}',
    'ssr/rendering/renderPage.tsx': 'export function renderPage() {}',
    'ssr/shared/renderContract.ts': 'export type RenderPage = () => void;',
    'ssr/shared/logSsrError.ts': 'export function logSsrError() {}',
    'ssr/server/index.ts':
      'import type { RenderPage } from "../shared/renderContract.ts"; import { logSsrError } from "../shared/logSsrError.ts"; logSsrError(); export type Renderer = RenderPage; export function start() {}',
  };
  for (const [file, source] of Object.entries(files)) {
    const path = join(web, file);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, source);
  }

  const eslint = new ESLint({ cwd: web });
  const valid = await eslint.lintFiles(Object.keys(files));
  assert.deepEqual(
    valid.flatMap(({ messages }) => messages),
    [],
  );

  const invalid = [
    {
      file: 'src/layouts/CommonLayout.tsx',
      source: 'import { HomePage } from "@/pages/home/HomePage"; void HomePage;',
      rules: ['boundaries/dependencies'],
    },
    {
      file: 'ssr/server/index.ts',
      source: 'export default function start() {} Promise.reject(new Error("error"));',
      rules: ['no-restricted-syntax', '@typescript-eslint/no-floating-promises'],
    },
    {
      file: 'ssr/server/index.ts',
      source: 'const value: number = JSON.parse("1"); void value;',
      rules: ['@typescript-eslint/no-unsafe-assignment'],
    },
    {
      file: 'ssr/server/index.ts',
      source: 'const value: any = 1; void value;',
      rules: ['@typescript-eslint/no-explicit-any'],
    },
    {
      file: 'ssr/server/index.ts',
      source: 'import axios from "axios"; void axios;',
      rules: ['unipie-shared/no-restricted-runtime-imports'],
    },
    {
      file: 'ssr/server/index.ts',
      source: 'import { logSsrError } from "../shared/logSsrError.js"; void logSsrError;',
      rules: ['unipie-shared/no-restricted-runtime-imports'],
    },
    {
      file: 'ssr/server/index.ts',
      source: 'import { render } from "../entry-server"; void render;',
      rules: ['boundaries/dependencies'],
    },
    {
      file: 'ssr/server/index.ts',
      source:
        'import type { render } from "../entry-server"; export type Renderer = typeof render;',
      rules: ['boundaries/dependencies'],
    },
    {
      file: 'src/pages/home/HomePage.tsx',
      source: 'import { readFile } from "node:fs/promises"; export const getFile = readFile;',
      rules: ['unipie-shared/no-restricted-runtime-imports'],
    },
    {
      file: 'src/pages/home/HomePage.tsx',
      source:
        'export async function load() { const { default: axios } = await import("axios"); return axios; }',
      rules: ['unipie-shared/no-restricted-runtime-imports'],
    },
    {
      file: 'src/pages/home/HomePage.tsx',
      source:
        'export function status(a: boolean, b: boolean, c: boolean) { return (a ? b : c) ? 1 : 2; }',
      rules: ['unipie-shared/no-nested-ternary'],
    },
    {
      file: 'src/pages/home/HomePage.tsx',
      source:
        'export function HomePage({ count }: { count: number }) { return <>{count && <span />}</>; }',
      rules: ['unipie-shared/no-numeric-jsx-guard'],
    },
    {
      file: 'src/pages/home/HomePage.tsx',
      source:
        'export function HomePage(ready: boolean) { if (!ready) return null; return <span />; }',
      rules: ['curly'],
    },
    {
      file: 'src/routes/index.tsx',
      source: 'export enum Mode { First, Second }',
      rules: ['no-restricted-syntax'],
    },
    {
      file: 'src/pages/home/HomePage.tsx',
      source: 'export const enum Mode { First, Second }',
      rules: ['no-restricted-syntax'],
    },
    {
      file: 'ssr/entry-client.tsx',
      source: 'import { render } from "./entry-server"; void render;',
      rules: ['boundaries/dependencies'],
    },
    {
      file: 'ssr/entry-client.tsx',
      source: 'import { renderPage } from "./rendering/renderPage"; void renderPage;',
      rules: ['boundaries/dependencies'],
    },
    {
      file: 'ssr/entry-client.tsx',
      source: 'import { start } from "./server/index"; void start;',
      rules: ['boundaries/dependencies'],
    },
    {
      file: 'src/pages/home/HomePage.tsx',
      source: 'import { createAppRouter } from "@/application/router"; void createAppRouter;',
      rules: ['boundaries/dependencies'],
    },
  ];

  for (const { file, source, rules } of invalid) {
    const [result] = await eslint.lintText(source, { filePath: file });
    const ruleIds = result.messages.map(({ ruleId }) => ruleId);
    for (const rule of rules) assert.ok(ruleIds.includes(rule), `${file}: ${rule}`);
  }

  // Vite와 별도로 Node 실행용 TypeScript가 실제로 지원하지 않는 문법과 경로를 검사해요.
  const configPath = join(web, 'ssr/server/tsconfig.json');
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, dirname(configPath));
  const validProgram = ts.createProgram(parsed.fileNames, parsed.options);
  assert.deepEqual(ts.getPreEmitDiagnostics(validProgram), []);

  const invalidServerFile = join(web, 'ssr/server/invalid.ts');
  await writeFile(
    invalidServerFile,
    'import { logSsrError } from "../shared/logSsrError"; logSsrError(); export enum Mode { Dev, Prod }',
  );
  const invalidProgram = ts.createProgram([...parsed.fileNames, invalidServerFile], parsed.options);
  const codes = ts.getPreEmitDiagnostics(invalidProgram).map((diagnostic) => diagnostic.code);
  assert.ok(codes.includes(2835), '확장자를 생략한 상대 import');
  assert.ok(codes.includes(1294), 'Node 타입 제거 모드의 enum');
});
