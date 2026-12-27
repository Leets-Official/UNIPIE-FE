# 공통 코드·문서 컨벤션

Unipie 웹·앱의 공통 코드 기준이에요. 코드의 변경 용이성은 [코드 품질 지침](code-quality.md), 플랫폼별 세부 구현은 [웹 지침](../web/guidelines.md)과 [앱 지침](../mobile/guidelines.md)을 함께 확인해요.

## 이름을 정해요

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| 자체 컴포넌트 파일과 심벌 | PascalCase로 맞춰요 | `ProfileSummary.tsx`, `ProfileSummary` |
| 기능·구조 폴더 | 소문자로 쓰고 여러 단어는 하이픈으로 이어요 | `account-settings`, `features` |
| 훅·유틸리티 파일과 심벌 | camelCase를 써요 | `useProfile.ts`, `formatDate.ts` |
| 테스트·스타일 | 대상 이름에 소문자 접미사를 붙여요 | `ProfileSummary.test.tsx`, `ProfileSummary.styles.ts` |
| 설정과 라우트 진입점 | 도구와 프레임워크의 파일명 규칙을 따라요 | `package.json`, `index.ts` |
| 상세 지침 | 설명적인 소문자 파일명을 써요 | `architecture.md` |

외부 도구가 생성하는 파일은 해당 도구의 경로와 이름 규칙을 따라요.

## 코드와 도구를 관리해요

- 앱의 자체 소스는 `.ts`와 `.tsx`로 작성해요. TypeScript strict 모드, `verbatimModuleSyntax`, `noUncheckedIndexedAccess`를 사용해요. 배열과 객체의 인덱스 접근에서 값이 없는 경우를 확인해요.
- 명시적 `any`를 금지해요. 암묵적 `any`와 외부 라이브러리에서 유입된 `any` 타입의 할당·전달·호출·반환·속성 접근도 TypeScript와 ESLint로 검사해요. 외부 데이터는 `unknown`으로 받아 Zod로 검증하고 필요한 타입을 추론해요. 타입만 가져오거나 내보낼 때는 `import type` 또는 `export type`을 사용해요.
- 비동기 작업의 Promise에는 `await` 또는 오류를 처리하는 후속 동작을 연결해요. 의도적으로 결과를 기다리지 않는 경우에는 실패 처리 여부를 확인하고 `void`로 의도를 드러내요. `no-floating-promises`로 검사해요.
- 각 앱의 `@/` 별칭은 해당 앱의 `src/`를 가리켜요. 소스 코드는 named export를 기본으로 하고, 라우트 진입점의 export 형식은 프레임워크의 규칙을 따라요. ESLint로 검사해요.
- 두 앱은 ESLint 10과 루트 `eslint.shared.mjs`의 공통 규칙을 사용하고 각 앱에서 필요한 플랫폼 규칙을 더해요. Prettier는 들여쓰기 2칸, 작은따옴표, 세미콜론, LF 개행을 루트 설정으로 통일해요. 린트 경고도 검사 실패로 처리해요.
- `if`·`else`와 반복문의 본문에는 중괄호를 사용해요. 한 줄의 `return`이나 `throw`도 같은 규칙을 적용해요. `curly: ['error', 'all']`로 자체 TS·TSX 소스를 검사해요. 조건문을 확장할 때 기존 제어 흐름을 쉽게 확인하고 여러 줄을 추가할 때 변경 범위를 줄일 수 있어요. [중괄호 토론](https://github.com/toss/frontend-fundamentals/discussions/41), [ESLint curly](https://eslint.org/docs/latest/rules/curly)
- VS Code에서 저장소 루트를 열면 [워크스페이스 설정](../../.vscode/settings.json)의 `eslint.workingDirectories`에 따라 앱별 ESLint 설정을 사용해요. 공통 ESLint 설정을 변경한 뒤 이전 진단이 남아 있으면 명령 팔레트에서 `ESLint: Restart ESLint Server`를 실행해요.
- 웹의 SSR 실행 코드도 공통 소스 규칙을 따르고 Node.js와 Vite의 실행 환경별 검사는 [웹 SSR 지침](../web/ssr.md)을 확인해요.
- React Hooks의 호출 순서, 의존성, 불변성, 렌더링 중 상태 변경 등 코드의 정확성과 관련된 규칙을 적용해요. 컴파일러 최적화 호환성에 해당하는 `incompatible-library`와 `unsupported-syntax` 진단은 필수 검사에서 제외하고 실제로 문제가 있는 컴포넌트에서 확인해요.
- Node.js는 루트 `.node-version`과 앱의 `engines.node`에 지정한 버전을 사용해요. 각 앱의 `packageManager`와 `engines`에 설치 도구 버전을 고정하고 앱별 lockfile을 함께 관리해요. 도구 버전을 바꾸면 양쪽 앱의 호환성을 확인해요.

## 상수와 리터럴 타입을 정의해요

- 타입에서만 사용하는 유한한 값의 집합은 리터럴 유니온으로 표현해요. 실행 중에도 이름이 있는 값의 참조가 필요하면 `as const` 객체 또는 배열을 선언하고 해당 값에서 타입을 추론해요.
- 외부 입력의 값 집합은 합의된 API 계약과 Zod 스키마를 기준으로 정의해요. 스키마가 이미 필요한 타입을 제공할 때는 같은 값 집합을 별도로 선언하지 않아요.
- 자체 실행 코드에 `enum`과 `const enum`을 선언하는 것은 금지하고 `no-restricted-syntax`로 검사해요. 외부 계약의 앰비언트 `declare enum` 타입 선언은 허용해요. Vite, Metro와 Node.js 직접 실행 환경에서 같은 TypeScript 선언 방식으로 값을 관리하면 런타임 변환이나 `const enum` 인라이닝 방식에 대한 의존성을 줄일 수 있어요.
- 객체를 `as const`로 선언한 경우에도 실제 런타임 불변성이 필요한지 확인해요. 사용되지 않는 상수의 제거 여부는 [번들링 지침](bundling.md#의존성과-에셋을-관리해요)에 따라 실제 빌드 결과로 판단해요.

```ts
type SortDirection = 'asc' | 'desc';

const sortOrder = {
  ascending: 'asc',
  descending: 'desc',
} as const;

type SortOrder = (typeof sortOrder)[keyof typeof sortOrder];
```

참고 문서 [enum과 as const 토론](https://github.com/toss/frontend-fundamentals/discussions/6), [TypeScript Enums](https://www.typescriptlang.org/docs/handbook/enums.html)

## 반복되는 실수를 정적 분석으로 예방해요

- 합의된 규칙을 코드 리뷰에서 반복해서 확인해야 한다면 TypeScript나 ESLint로 검사할 수 있는지 먼저 확인해요. 타입 계약은 TypeScript, 코드 구조와 라이브러리 사용 방식은 ESLint, 실행 중 들어오는 외부 입력은 Zod로 검사해요.
- 기존 ESLint 규칙과 플러그인을 먼저 활용해요. 프로젝트 고유의 간단한 구문은 `no-restricted-syntax`의 AST 셀렉터로 표현하고, 실제 import나 선언 및 호출 관계를 구분해야 하면 자체 규칙을 작성해요.
- 자체 규칙은 소스 문자열 검색보다 AST 노드, 스코프와 필요한 경우 타입 정보를 사용해 검사해요. 별칭, 같은 이름의 지역 변수, 정상 코드가 포함하는 문자열 등에서 오탐이 생기지 않는지 확인해요.
- 플랫폼 전용 규칙은 해당 앱의 `eslint-rules/`에 두고, 두 앱에 적용하는 규칙은 루트 `eslint-rules/`에 두어 `eslint.shared.mjs`에서 연결해요. 오류 메시지에는 수정에 사용할 함수나 패턴을 알려줘요.
- 자체 규칙을 추가하거나 수정할 때는 `RuleTester`로 허용되는 코드와 위반 코드, 경계 사례를 검증하고 대상 앱의 `check`에 연결해요. 수정 결과의 의미가 확실할 때 자동 수정을 사용해요.

| 검사 규칙 | 검사 범위 |
| --- | --- |
| `unipie-shared/no-nested-ternary` | 자체 TS·TSX의 같은 조건식 안에 중첩된 삼항. [가독성 기준](code-quality.md#위에서-아래로-자연스럽게-읽히게-해요) |
| `unipie-shared/no-numeric-jsx-guard` | JSX 자식과 JSX를 직접 반환하는 `&&`의 숫자·bigint 조건을 타입 정보로 검사. 숫자가 포함된 유니온도 검사하며 일반 계산·JSX 속성은 제외 |
| `unipie-shared/no-restricted-runtime-imports` | Axios 실행 코드와 웹의 실행 환경별 모듈 제한. 정적 import·re-export, 문자열로 식별 가능한 동적 import와 require |
| `curly` | 자체 소스의 조건문·반복문 본문에 중괄호 사용 |
| `no-restricted-syntax` | 라우트 진입점을 포함한 자체 소스의 런타임 enum·const enum 선언 제한 |

import 경계, named export, 타입 안전성과 Promise 처리도 공통 설정에서 검사해요. [웹 UI 지침](../web/ui.md#react-compiler를-사용해요)과 [앱 지침](../mobile/guidelines.md)에서 플랫폼별 AST 규칙과 예외를 확인해요.

참고 문서 [ESLint와 AST로 코드 퀄리티 높이기](https://toss.tech/article/improving-code-quality-via-eslint-and-ast), [ESLint Custom Rules](https://eslint.org/docs/latest/extend/custom-rules)

## 코드의 역할과 설계 의도를 주석으로 남겨요

- 모듈이나 함수의 책임, 구현을 선택한 이유, 코드만 읽어서는 파악하기 어려운 제약과 예외에 필요한 만큼 주석을 추가해요. 함수 이름과 타입으로 역할이 충분히 드러나는 곳은 생략해요.
- 공개 함수의 입력·출력 계약, 실패 조건, 부수 효과에 추가 설명이 필요하면 JSDoc을 사용해요. 복잡한 설정과 분기에서는 선택 이유와 영향 범위를 짧게 적어요.
- 주석은 한국어로 간결하게 쓰고 타입·API 식별자는 원문을 유지해요. 의미 있는 코드 변경과 함께 주석도 갱신해요.

## 상태와 API를 분리해요

| 도구 | 책임 |
| --- | --- |
| React 상태 | 컴포넌트 내부 UI 상태 |
| Zustand | 화면과 기능에서 공유하는 클라이언트 상태 |
| TanStack Query | 서버 데이터 조회·변경·캐싱 |
| Axios | HTTP 통신 및 공통 요청 설정 |
| Zod | 외부 데이터와 파라미터 검증 |

```text
Section → 전용 Query Hook → 개별 API 함수 → 공통 Axios client
```

- API 요청 하나마다 이름을 가진 함수와 파일을 두고, 전용 Query·Mutation Hook이 조회·변경 상태를 관리해요. 조회 Hook은 Query 결과 객체를, 변경 Hook은 Mutation 결과 객체를 반환해요. 파생 데이터만 제공하거나 Suspense 등 실행 계약이 다른 함수는 역할이 드러나는 이름을 사용해요. 배치는 [저장소 구조](architecture.md#화면과-기능을-조립해요)를 따라요.
- 실제 서버 Query를 처음 연결할 때 Query Key 의존성과 QueryClient 안정성을 검사하는 [TanStack Query ESLint 규칙](https://tanstack.com/query/latest/docs/eslint/eslint-plugin-query)의 적용 범위를 확인해요.
- 공통 Axios 클라이언트는 HTTP 통신을 담당해요. `axios`의 실행 코드 import·re-export·동적 로드는 앱의 `shared/api`에서만 사용하고 요청 함수는 공통 클라이언트에 연결해요. 타입 전용 import는 필요한 곳에 둘 수 있어요. 도메인 데이터 가공과 사용자의 작업 흐름은 해당 기능에 둬요. 서버 데이터는 TanStack Query의 캐시를 기준으로 사용해요.
- 외부 입력과 API 응답은 Zod로 검증하고 가능한 타입은 `z.infer`로 추론해요. 실제 스키마는 합의된 서버 계약에 맞춰 작성해요.
- 공개 함수의 입력값, 반환값, 실패 조건과 부수 효과를 [동작의 예측 가능성 기준](code-quality.md#2-동작을-예측할-수-있게-해요)에 맞춰 정의해요.
- 복잡한 UI 상태와 상호작용은 실제로 책임을 분리할 수 있을 때 전용 Hook으로 옮겨요. 공통 코드의 경계는 [저장소 구조](architecture.md)를 따라요.

## 환경과 검증 기준을 맞춰요

API 주소 같은 환경에 따라 달라지는 값은 대상 앱의 환경 변수로 관리해요. 개발자가 복사할 수 있는 `.env.example`에는 이름과 공개 예시 값만 적어요. 클라이언트에서 사용되는 설정은 공개 가능한 값으로 구성해요.

실행과 검증 명령은 [웹 검증](../web/verification.md), [앱 검증](../mobile/guidelines.md#검증)을 따라요. 변경 범위와 PR 검사는 [브랜치 지침](branch.md#검증하고-리뷰해요)에서 확인해요.

## 문서를 작성해요

기술 문서와 개발 지침은 [문서 작성 규칙](writing.md)을 따라요.
