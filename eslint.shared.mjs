import { resolve } from 'node:path';

const root = import.meta.dirname;
const ownApp = '{{ from.element.captured.app }}';

const mobileEnvRules = [
  {
    selector:
      'MemberExpression[object.type="MemberExpression"][object.object.name="process"][object.property.name="env"][computed=true], MemberExpression[object.name="process"][computed=true][property.value="env"]',
    message: 'Expo 환경 변수는 process.env.EXPO_PUBLIC_NAME 형식으로 사용해요.',
  },
  {
    selector:
      'VariableDeclarator[init.type="MemberExpression"][init.object.name="process"][init.property.name="env"]',
    message: '환경 변수 객체를 별칭으로 저장하거나 구조 분해하지 말고 각 변수를 직접 참조해요.',
  },
];

export function createSharedConfig({ platform, js, tseslint, reactHooks, boundaries, globals }) {
  const web = platform === 'web';
  const platformSyntaxRules = web ? [] : mobileEnvRules;

  return [
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      files: ['src/**/*.{ts,tsx}'],
      ...reactHooks.configs.flat.recommended,
      plugins: {
        ...reactHooks.configs.flat.recommended.plugins,
        boundaries,
      },
      languageOptions: {
        ...(web ? { globals: globals.browser } : {}),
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
        // 웹 진입점과 생성된 라우트 트리는 일반 화면 계층과 별도로 분류해요.
        'boundaries/files': [
          { category: 'entry', pattern: 'apps/*/src/main.tsx', capture: ['app'] },
          {
            category: 'generated-route',
            pattern: 'apps/*/src/routeTree.gen.ts',
            capture: ['app'],
          },
        ],
        'import/resolver': {
          typescript: { project: resolve(root, 'apps', platform, 'tsconfig.json') },
          node: { extensions: ['.js', '.jsx', '.ts', '.tsx', '.json', '.css'] },
        },
      },
      rules: {
        ...reactHooks.configs.flat.recommended.rules,
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/no-unsafe-assignment': 'error',
        '@typescript-eslint/no-unsafe-argument': 'error',
        '@typescript-eslint/no-unsafe-call': 'error',
        '@typescript-eslint/no-unsafe-member-access': 'error',
        '@typescript-eslint/no-unsafe-return': 'error',
        '@typescript-eslint/no-floating-promises': 'error',
        '@typescript-eslint/consistent-type-imports': 'error',
        '@typescript-eslint/consistent-type-exports': 'error',
        'react-hooks/exhaustive-deps': 'error',
        // 컴파일러 호환성 진단은 개별 컴포넌트의 최적화 여부에 따라 판단해요.
        'react-hooks/incompatible-library': 'off',
        'react-hooks/unsupported-syntax': 'off',
        ...(!web && {
          'react-hooks/config': 'off',
          'react-hooks/gating': 'off',
          'react-hooks/preserve-manual-memoization': 'off',
        }),
        'boundaries/no-unknown-files': 'error',
        'boundaries/dependencies': [
          'error',
          {
            default: 'disallow',
            checkUnknownLocals: true,
            // 같은 앱의 하위 계층으로 연결하는 경우만 허용해요. 같은 요소 내부 참조는 기본 허용돼요.
            policies: [
              {
                from: { file: { categories: 'entry' } },
                allow: {
                  to: [
                    { element: { captured: { app: '{{ from.file.captured.app }}' } } },
                    {
                      file: {
                        categories: 'generated-route',
                        captured: { app: '{{ from.file.captured.app }}' },
                      },
                    },
                  ],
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
      files: ['src/**/*.{js,jsx,mjs,cjs,mts,cts}'],
      rules: {
        'no-restricted-syntax': [
          'error',
          { selector: 'Program', message: '앱 소스는 .ts 또는 .tsx 파일로 작성해요.' },
        ],
      },
    },
    ...(!web
      ? [
          {
            files: ['src/**/*.{ts,tsx}'],
            rules: { 'no-restricted-syntax': ['error', ...mobileEnvRules] },
          },
        ]
      : []),
    {
      files: ['src/**/*.{ts,tsx}'],
      ignores: ['src/app/**', 'src/routes/**'],
      rules: {
        'no-restricted-syntax': [
          'error',
          ...platformSyntaxRules,
          {
            selector:
              'ExportDefaultDeclaration, ExportSpecifier[exported.name="default"], ExportSpecifier[exported.value="default"]',
            message: '프레임워크의 라우트 진입점을 제외한 코드는 named export를 사용해요.',
          },
        ],
      },
    },
    {
      files: ['src/**/*.{ts,tsx}'],
      ignores: ['src/shared/api/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: 'axios',
                allowTypeImports: true,
                message: '공통 Axios 클라이언트를 사용해요.',
              },
            ],
            patterns: [
              {
                group: ['axios/*'],
                allowTypeImports: true,
                message: '공통 Axios 클라이언트를 사용해요.',
              },
            ],
          },
        ],
      },
    },
    { files: ['*.{ts,mjs}'], languageOptions: { globals: globals.node } },
  ];
}
