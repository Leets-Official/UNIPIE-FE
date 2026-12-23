import { describe, it } from 'node:test';
import { resolve } from 'node:path';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import {
  noNestedTernary,
  noNumericJsxGuard,
  noRestrictedRuntimeImports,
} from '../../../eslint-rules/source-rules.mjs';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

tester.run('no-nested-ternary', noNestedTernary, {
  valid: [
    'const label = ready ? "ready" : "waiting";',
    'const result = ready ? items.map((item) => item.valid ? 1 : 0) : [];',
  ],
  invalid: [
    { code: 'const value = a ? b ? 1 : 2 : 3;', errors: [{ messageId: 'nested' }] },
    { code: 'const value = (a ? b : c) ? 1 : 2;', errors: [{ messageId: 'nested' }] },
    { code: 'const value = a ? (b && (c ? 1 : 2)) : 3;', errors: [{ messageId: 'nested' }] },
  ],
});

const jsxFilename = resolve(import.meta.dirname, '../src/pages/home/HomePage.tsx');
const typedTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      projectService: true,
      tsconfigRootDir: resolve(import.meta.dirname, '..'),
    },
  },
});

typedTester.run('no-numeric-jsx-guard', noNumericJsxGuard, {
  valid: [
    'function View({ count }: { count: number }) { return <>{count > 0 && <span />}</>; }',
    'function View({ ready }: { ready: boolean | undefined }) { return <>{ready && <span />}</>; }',
    'function View({ item }: { item: { label: string } | null }) { return <>{item != null && <span>{item.label}</span>}</>; }',
    'function View({ count }: { count: number }) { return <>{(count && <span />) || <p />}</>; }',
    'function View({ count }: { count: number }) { return <span data-count={count && 2}>{count}</span>; }',
    'function View({ ready }: { ready: boolean }) { return <>{ready ? <span /> : null}</>; }',
    'function View({ ready }: { ready: boolean }) { return ready && <span />; }',
    'function View({ count }: { count: number }) { return (count && <span />) || <p />; }',
    'function View({ count }: { count: number }) { return (count && <span />) || null; }',
    'function calculate(count: number) { return count && 2; }',
  ].map((code) => ({ code, filename: jsxFilename })),
  invalid: [
    'function View({ count }: { count: number }) { return <>{count && <span />}</>; }',
    'function View({ count }: { count: number | undefined }) { return <>{count && <span />}</>; }',
    'function View({ count }: { count: bigint }) { return <>{count && <span />}</>; }',
    'function View<T extends number>({ count }: { count: T }) { return <>{count && <span />}</>; }',
    'function View({ count, ready }: { count: number; ready: boolean }) { return <>{ready && (count && <span />)}</>; }',
    'function View({ count, ready }: { count: number; ready: boolean }) { return <>{(count && ready) && <span />}</>; }',
    'function View({ count, ready }: { count: number; ready: boolean }) { return <>{ready ? (count && <span />) : null}</>; }',
    'function View({ count }: { count: number }) { return <>{(count && <span />) ?? <p />}</>; }',
    'function View() { return <>{0 && <span />}</>; }',
    'function View({ count }: { count: number }) { return count && <span />; }',
    'const View = ({ count }: { count: number }) => count && <span />;',
    'function View({ count, ready }: { count: number; ready: boolean }) { return ready ? count && <span /> : null; }',
    'function View({ count, ready }: { count: number; ready: boolean }) { return count && ((ready && <span />) || null); }',
  ].map((code) => ({ code, filename: jsxFilename, errors: [{ messageId: 'numericGuard' }] })),
});

const restricted = [{ axios: true, nodeBuiltins: true }];
tester.run('no-restricted-runtime-imports', noRestrictedRuntimeImports, {
  valid: [
    { code: 'import type { AxiosError } from "axios";', options: restricted },
    { code: 'export type { Stats } from "node:fs";', options: restricted },
    { code: 'import { Button } from "./button";', options: restricted },
    { code: 'function get(require) { return require("axios"); }', options: restricted },
    { code: 'import axios from "axios";', options: [{ nodeBuiltins: true }] },
    { code: 'import { readFile } from "node:fs";', options: [{ axios: true }] },
    {
      code: 'import { start } from "./start.ts";',
      options: [{ nodeRelativeExtensions: true }],
    },
  ],
  invalid: [
    { code: 'import axios from "axios";', options: restricted, errors: [{ messageId: 'axios' }] },
    { code: 'void import("axios");', options: restricted, errors: [{ messageId: 'axios' }] },
    { code: 'void import(`axios`);', options: restricted, errors: [{ messageId: 'axios' }] },
    { code: 'require("axios");', options: restricted, errors: [{ messageId: 'axios' }] },
    {
      code: 'export { default } from "axios";',
      options: restricted,
      errors: [{ messageId: 'axios' }],
    },
    { code: 'import "node:fs";', options: restricted, errors: [{ messageId: 'nodeBuiltin' }] },
    {
      code: 'void import("fs/promises");',
      options: restricted,
      errors: [{ messageId: 'nodeBuiltin' }],
    },
    {
      code: 'import { start } from "./start.js";',
      options: [{ nodeRelativeExtensions: true }],
      errors: [{ messageId: 'nodeRelativeExtension' }],
    },
    {
      code: 'void import("./start");',
      options: [{ nodeRelativeExtensions: true }],
      errors: [{ messageId: 'nodeRelativeExtension' }],
    },
  ],
});
