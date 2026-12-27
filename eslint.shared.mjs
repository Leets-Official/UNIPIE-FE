import { resolve } from 'node:path';
import {
  noNestedTernary,
  noNumericJsxGuard,
  noRestrictedRuntimeImports,
} from './eslint-rules/source-rules.mjs';

const root = import.meta.dirname;
const ownApp = '{{ from.element.captured.app }}';
const ownFileApp = '{{ from.file.captured.app }}';

const enumRestriction = {
  selector: 'TSEnumDeclaration[declare!=true]',
  message: '직접 선언하는 enum과 const enum은 리터럴 유니온 또는 as const 상수로 표현해요.',
};

const mobileEnvRules = [
  {
    selector: 'MemberExpression[object.name="process"][computed=true][property.value="env"]',
    message: 'Expo 환경 변수는 process.env.EXPO_PUBLIC_NAME 형식으로 사용해요.',
  },
  {
    selector:
      'MemberExpression[object.name="process"][property.name="env"][computed=false]:not(MemberExpression[computed=false] > MemberExpression.object)',
    message: 'Expo 환경 변수는 process.env.EXPO_PUBLIC_NAME 형식으로 직접 참조해요.',
  },
  {
    selector:
      ':matches(VariableDeclarator[init.name="process"], AssignmentExpression[right.name="process"]) > ObjectPattern > Property:matches([key.name="env"], [key.value="env"])',
    message: 'process에서 env 객체를 분리하지 말고 환경 변수를 직접 참조해요.',
  },
];

export function createSharedConfig({
  platform,
  js,
  tseslint,
  reactHooks,
  boundaries,
  globals,
  prettier,
}) {
  const web = platform === 'web';
  const sourceSyntaxRules = [enumRestriction, ...(web ? [] : mobileEnvRules)];
  const applicationFiles = web ? ['src/**/*.{ts,tsx}', 'ssr/**/*.{ts,tsx}'] : ['src/**/*.{ts,tsx}'];

  return [
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      files: applicationFiles,
      plugins: {
        boundaries,
        'unipie-shared': {
          rules: {
            'no-nested-ternary': noNestedTernary,
            'no-numeric-jsx-guard': noNumericJsxGuard,
            'no-restricted-runtime-imports': noRestrictedRuntimeImports,
          },
        },
      },
      languageOptions: {
        parserOptions: {
          projectService: true,
          tsconfigRootDir: resolve(root, 'apps', platform),
        },
      },
      settings: {
        // 앱과 화면·기능 단위를 구분해 서로의 내부 코드에 의존하지 않도록 검사해요.
        'boundaries/root-path': root,
        'boundaries/legacy-templates': false,
        'boundaries/elements': [
          {
            type: 'route',
            pattern: ['apps/*/src/routes', 'apps/*/src/app'],
            capture: ['app'],
            partialMatch: false,
          },
          {
            type: 'screen',
            pattern: ['apps/*/src/pages/*', 'apps/*/src/screens/*'],
            capture: ['app', 'name'],
            partialMatch: false,
          },
          {
            type: 'feature',
            pattern: 'apps/*/src/features/*',
            capture: ['app', 'name'],
            partialMatch: false,
          },
          {
            type: 'layout',
            pattern: 'apps/*/src/layouts/*',
            capture: ['app', 'name'],
            partialMatch: false,
          },
          {
            type: 'navigation',
            pattern: 'apps/*/src/navigation',
            capture: ['app'],
            partialMatch: false,
          },
          {
            type: 'shared',
            pattern: 'apps/*/src/shared',
            capture: ['app'],
            partialMatch: false,
          },
        ],
        // 특수 진입점과 서버 전용 폴더를 먼저 분류하고 나머지는 폴더 단위로 확장할 수 있게 해요.
        'boundaries/files-single-match': true,
        'boundaries/files': [
          {
            category: 'layout-file',
            pattern: 'apps/*/src/layouts/*.tsx',
            capture: ['app', 'name'],
          },
          {
            category: 'entry-client',
            pattern: 'apps/*/ssr/entry-client.tsx',
            capture: ['app'],
          },
          {
            category: 'entry-server',
            pattern: 'apps/*/ssr/entry-server.tsx',
            capture: ['app'],
          },
          {
            category: 'ssr-router',
            pattern: 'apps/*/ssr/createSsrRouter.ts',
            capture: ['app'],
          },
          {
            category: 'ssr-server',
            pattern: 'apps/*/ssr/server/**/*',
            capture: ['app'],
          },
          {
            category: 'ssr-rendering',
            pattern: 'apps/*/ssr/rendering/**/*',
            capture: ['app'],
          },
          {
            category: 'ssr-shared',
            pattern: 'apps/*/ssr/shared/**/*',
            capture: ['app'],
          },
          {
            category: 'ssr-support',
            pattern: 'apps/*/ssr/**/*',
            capture: ['app'],
          },
          { category: 'router', pattern: 'apps/*/src/application/router.tsx', capture: ['app'] },
          {
            category: 'generated-route',
            pattern: 'apps/*/src/application/routeTree.gen.ts',
            capture: ['app'],
          },
          {
            category: 'application-support',
            pattern: 'apps/*/src/application/**/*',
            capture: ['app'],
          },
        ],
        'import/resolver': {
          typescript: { project: resolve(root, 'apps', platform, 'tsconfig.json') },
          node: { extensions: ['.js', '.jsx', '.ts', '.tsx', '.json', '.css'] },
        },
      },
      rules: {
        'unipie-shared/no-nested-ternary': 'error',
        'unipie-shared/no-numeric-jsx-guard': 'error',
        'unipie-shared/no-restricted-runtime-imports': ['error', { axios: true }],
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/no-unsafe-assignment': 'error',
        '@typescript-eslint/no-unsafe-argument': 'error',
        '@typescript-eslint/no-unsafe-call': 'error',
        '@typescript-eslint/no-unsafe-member-access': 'error',
        '@typescript-eslint/no-unsafe-return': 'error',
        '@typescript-eslint/no-floating-promises': 'error',
        '@typescript-eslint/consistent-type-imports': 'error',
        '@typescript-eslint/consistent-type-exports': 'error',
        'boundaries/no-unknown-files': 'error',
        'boundaries/dependencies': [
          'error',
          {
            default: 'disallow',
            checkUnknownLocals: true,
            // 같은 앱의 하위 계층으로 연결하는 경우만 허용해요. 같은 요소 내부 참조는 기본 허용돼요.
            policies: [
              {
                from: {
                  file: {
                    categories: [
                      'entry-client',
                      'entry-server',
                      'ssr-router',
                      'ssr-support',
                      'ssr-rendering',
                    ],
                  },
                },
                allow: {
                  to: {
                    file: {
                      categories: ['ssr-support', 'ssr-shared', 'application-support'],
                      captured: { app: ownFileApp },
                    },
                  },
                },
              },
              {
                from: { file: { categories: ['entry-client', 'entry-server', 'ssr-rendering'] } },
                allow: {
                  to: {
                    file: { categories: 'ssr-router', captured: { app: ownFileApp } },
                  },
                },
              },
              {
                from: { file: { categories: ['entry-server', 'ssr-rendering'] } },
                allow: {
                  to: {
                    file: { categories: 'ssr-rendering', captured: { app: ownFileApp } },
                  },
                },
              },
              {
                from: { file: { categories: 'ssr-server' } },
                allow: {
                  to: {
                    file: {
                      categories: ['ssr-server', 'ssr-shared'],
                      captured: { app: ownFileApp },
                    },
                  },
                },
              },
              {
                // Node와 Vite가 함께 쓰는 SSR 계약·진단 모듈은 서로의 실행 코드에 의존하지 않아요.
                from: { file: { categories: 'ssr-shared' } },
                allow: {
                  to: {
                    file: { categories: 'ssr-shared', captured: { app: ownFileApp } },
                  },
                },
              },
              {
                from: { file: { categories: 'ssr-router' } },
                allow: {
                  to: {
                    file: {
                      categories: 'router',
                      captured: { app: ownFileApp },
                    },
                  },
                },
              },
              {
                from: { file: { categories: 'router' } },
                allow: {
                  to: [
                    {
                      element: {
                        type: 'shared',
                        captured: { app: ownFileApp },
                      },
                    },
                    {
                      file: {
                        categories: ['application-support', 'generated-route'],
                        captured: { app: ownFileApp },
                      },
                    },
                  ],
                },
              },
              {
                from: {
                  file: { categories: ['application-support', 'ssr-support', 'ssr-rendering'] },
                },
                allow: {
                  to: {
                    element: {
                      type: 'shared',
                      captured: { app: ownFileApp },
                    },
                  },
                },
              },
              {
                from: { file: { categories: 'application-support' } },
                allow: {
                  to: {
                    file: { categories: 'application-support', captured: { app: ownFileApp } },
                  },
                },
              },
              {
                from: { element: { type: 'route' } },
                allow: {
                  to: {
                    element: {
                      type: ['screen', 'feature', 'layout', 'navigation', 'shared'],
                      captured: { app: ownApp },
                    },
                  },
                },
              },
              {
                from: { element: { type: 'screen' } },
                allow: {
                  to: {
                    element: {
                      type: ['feature', 'layout', 'navigation', 'shared'],
                      captured: { app: ownApp },
                    },
                  },
                },
              },
              {
                // layouts 바로 아래의 단일 파일에도 레이아웃 폴더와 같은 의존 방향을 적용해요.
                from: { element: { type: ['route', 'screen'] } },
                allow: {
                  to: { file: { categories: 'layout-file', captured: { app: ownApp } } },
                },
              },
              {
                from: { file: { categories: 'layout-file' } },
                allow: {
                  to: {
                    element: {
                      type: ['feature', 'navigation', 'shared'],
                      captured: { app: ownFileApp },
                    },
                  },
                },
              },
              {
                from: { element: { type: 'layout' } },
                allow: {
                  to: {
                    element: {
                      type: ['feature', 'navigation', 'shared'],
                      captured: { app: ownApp },
                    },
                  },
                },
              },
              {
                from: { element: { type: 'feature' } },
                allow: {
                  to: { element: { type: ['navigation', 'shared'], captured: { app: ownApp } } },
                },
              },
              {
                from: { element: { type: 'navigation' } },
                allow: { to: { element: { type: 'shared', captured: { app: ownApp } } } },
              },
            ],
          },
        ],
      },
    },
    {
      files: applicationFiles,
      ignores: web ? ['ssr/server/**'] : [],
      ...reactHooks.configs.flat.recommended,
      languageOptions: web ? { globals: globals.browser } : {},
      rules: {
        ...reactHooks.configs.flat.recommended.rules,
        'react-hooks/exhaustive-deps': 'error',
        // 컴파일러 호환성 진단은 개별 컴포넌트의 최적화 여부에 따라 판단해요.
        'react-hooks/incompatible-library': 'off',
        'react-hooks/unsupported-syntax': 'off',
        ...(!web && {
          'react-hooks/config': 'off',
          'react-hooks/gating': 'off',
          'react-hooks/preserve-manual-memoization': 'off',
        }),
      },
    },
    {
      files: web
        ? ['src/**/*.{js,jsx,mjs,cjs,mts,cts}', 'ssr/**/*.{js,jsx,mjs,cjs,mts,cts}']
        : ['src/**/*.{js,jsx,mjs,cjs,mts,cts}'],
      rules: {
        'no-restricted-syntax': [
          'error',
          { selector: 'Program', message: '앱 소스는 .ts 또는 .tsx 파일로 작성해요.' },
        ],
      },
    },
    {
      files: applicationFiles,
      rules: { 'no-restricted-syntax': ['error', ...sourceSyntaxRules] },
    },
    {
      files: applicationFiles,
      ignores: ['src/app/**', 'src/routes/**'],
      rules: {
        'no-restricted-syntax': [
          'error',
          ...sourceSyntaxRules,
          {
            selector:
              'ExportDefaultDeclaration, ExportSpecifier[exported.name="default"], ExportSpecifier[exported.value="default"]',
            message: '프레임워크의 라우트 진입점을 제외한 코드는 named export를 사용해요.',
          },
        ],
      },
    },
    {
      files: ['src/shared/api/**/*.{ts,tsx}'],
      rules: { 'unipie-shared/no-restricted-runtime-imports': 'off' },
    },
    { files: ['*.{ts,mjs}'], languageOptions: { globals: globals.node } },
    prettier,
    {
      // Prettier와 충돌하지 않는 중괄호 규칙은 포맷 설정 뒤에 명시적으로 적용해요.
      files: applicationFiles,
      rules: { curly: ['error', 'all'] },
    },
  ];
}
