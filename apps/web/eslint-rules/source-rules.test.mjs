import { describe, it } from 'node:test';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import {
  noNestedTernary,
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
