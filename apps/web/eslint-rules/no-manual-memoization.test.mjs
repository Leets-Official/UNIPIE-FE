import { describe, it } from 'node:test';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import rule from './no-manual-memoization.mjs';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parser: tseslint.parser } });
tester.run('no-manual-memoization', rule, {
  valid: [
    "import { useState } from 'react';",
    "import * as React from 'react'; React.useState(0);",
    "import React from 'react'; function test(React) { React.useMemo(); }",
    "import type { useMemo } from 'react';",
    "import { useMemo } from './hooks'; useMemo();",
    'const other = {useMemo: () => 1}; other.useMemo();',
  ],
  invalid: [
    "import { useMemo } from 'react';",
    "import { useCallback as cache } from 'react';",
    "import React from 'react'; React.useMemo(() => 1, []);",
    "import * as R from 'react'; R['useCallback'](() => 1, []);",
    "import React from 'react'; const { useMemo: cache } = React;",
  ].map((code) => ({ code, errors: [{ messageId: 'preferCompiler' }] })),
});
