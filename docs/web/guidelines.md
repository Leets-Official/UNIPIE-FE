# 웹 프론트엔드 지침

웹 구현은 `apps/web`에 둬요.

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프레임워크·빌드 | React, Vite SSR, React Compiler |
| SSR 실행 환경 | Node.js, Express |
| 패키지 매니저 | pnpm |
| UI·스타일 | ELI Design, Emotion |
| 라우팅 | TanStack Router 파일 기반 라우팅 |
| HTTP 통신 | Axios |
| 클라이언트 상태 | Zustand |
| 서버 상태 | TanStack Query |
| 데이터 검증 | Zod |

의존성 설치는 `apps/web`에서 `packageManager`에 고정된 pnpm으로 실행해요. 고정 설치와 도구 버전 확인 방법은 [개발 시작](../initial-plan.md#개발-시작)을 따라요. `VITE_API_BASE_URL`은 서버 주소가 확정되면 대상 환경의 설정에 입력해요. 상태와 데이터 검증의 공통 기준은 [공통 컨벤션](../engineering/conventions.md)을 따라요.

## 폴더 구조

```text
apps/web/
├── ssr/
│   ├── entry-client.tsx
│   ├── entry-server.tsx
│   ├── createSsrRouter.ts
│   ├── rendering/
│   │   └── renderPage.tsx
│   ├── shared/
│   │   ├── renderContract.ts
│   │   └── logSsrError.ts
│   └── server/
│       ├── index.ts
│       ├── createPageLoader.ts
│       ├── createSsrRequestHandler.ts
│       └── tsconfig.json
├── src/
│   ├── application/
│   │   ├── AppError.tsx
│   │   ├── router.tsx
│   │   ├── routeTree.gen.ts
│   │   ├── AppProviders.tsx
│   │   └── createEmotionCache.ts
│   ├── routes/
│   ├── pages/
│   ├── features/
│   ├── layouts/
│   └── shared/
├── tests/
│   └── ssr.test.mjs
├── eslint-rules/
├── .env.example
├── index.html
├── vite.config.ts
├── tsr.config.json
├── tsconfig.json
├── eslint.config.mjs
├── package.json
└── pnpm-lock.yaml
```

| 경로 | 역할 |
| --- | --- |
| `ssr/entry-client.tsx` | 브라우저에서 `hydrateRoot`로 서버 HTML에 상호작용 연결 |
| `ssr/entry-server.tsx` | SSR 요청을 렌더링 함수에 연결 |
| `ssr/createSsrRouter.ts` | 공통 라우터와 Query SSR 연동 |
| `ssr/rendering/` | Vite 서버 전용 HTML 렌더링, Emotion 초기 CSS 추출, 안전한 오류 응답 |
| `ssr/shared/` | Node.js HTTP 실행과 Vite 렌더링이 함께 사용하는 타입 계약과 오류 기록 |
| `ssr/server/index.ts` | HTTP 서버 실행, 실행 모드 및 포트 설정 |
| `ssr/server/createPageLoader.ts` | Vite 개발 미들웨어, SSR 렌더 모듈 및 HTML 템플릿 로딩, 운영 정적 에셋 제공 |
| `ssr/server/createSsrRequestHandler.ts` | HTTP 요청·응답 변환, 요청 취소와 응답 오류 처리 |
| `ssr/server/tsconfig.json` | Node.js 직접 실행 코드와 SSR 공유 모듈의 타입·모듈 해석 검사 |
| `src/application/router.tsx` | 공통 라우터와 QueryClient 생성 |
| `src/application/AppError.tsx` | 공통 페이지 오류 화면 |
| `src/application/routeTree.gen.ts` | TanStack Router가 생성하는 라우트 트리와 타입 |
| `src/application/AppProviders.tsx` | 서버와 브라우저에서 사용하는 Provider 조립 |
| `src/application/createEmotionCache.ts` | 초기 스타일과 하이드레이션에서 사용하는 Emotion 캐시 생성 |
| `index.html` | 공통 HTML 템플릿과 클라이언트 진입점 연결 |
| `tests/` | SSR 동작 검증 |

`ssr/`에는 SSR과 하이드레이션에 필요한 코드만 배치해요. `src/application/`에는 웹 전체의 라우터, Provider와 캐시 구성을 두고 `src/routes/`에서 개별 라우트를 정의해요. 서비스 화면 계층의 책임과 폴더 생성 기준은 [저장소 구조](../engineering/architecture.md)를 따라요.

```text
 ssr/server/                   index.html
    ↓                              ↓
 entry-server.tsx             entry-client.tsx
    ↓                              │
 ssr/rendering/                    │
    └───────────┬──────────────────┘
                ↓
 ssr/createSsrRouter.ts
                ↓
 src/application/router.tsx + 공통 초기화 모듈
                ↓
 routeTree.gen.ts → routes/ → pages/
                               ↓
                       features/ · layouts/
                               ↓
                            shared/
```

- `ssr/server/`는 렌더 진입점을 Vite 또는 운영 서버 번들로 불러와요. Node.js 실행 코드에서 참조하는 공통 계약·보조 코드는 `ssr/shared/`에 두고 두 실행 환경에서 사용할 수 있게 작성해요.
- 두 진입점이 `createSsrRouter`와 공통 초기화 모듈을 사용해요. 서버 진입점은 `ssr/rendering/`에도 연결할 수 있어요. SSR 공통 모듈은 `ssr/`에 두고 서버 전용 렌더링 모듈과 Node.js 실행 코드는 각자의 하위 폴더에 배치해요.
- `application/`의 Provider와 초기화 보조 모듈은 같은 폴더에서 함께 사용하고 공통 라우터는 Provider와 생성된 라우트 트리를 참조해요. 화면과 기능은 초기화 코드에 역으로 의존하지 않아요. 새 Provider나 SSR 보조 모듈을 추가할 때 해당 폴더의 ESLint 경계를 유지해요.
- 생성 라우트 트리의 위치는 `tsr.config.json`으로 관리해요. 생성 파일은 직접 수정하지 않아요.

## 구현 기준

- 웹 코드를 작성하거나 리뷰할 때 [공통 코드 품질 지침](../engineering/code-quality.md)과 웹의 SSR 실행 및 타입 안전 라우팅 기준을 함께 적용해요.
- `src/routes`의 라우트 파일은 경로와 URL 파라미터를 정의하고 `src/pages`의 화면 컴포넌트를 연결해요. 생성된 경로 타입으로 화면 이동을 검사하고 `validateSearch` 등 입력 경계에서 Zod로 외부 값을 검증해요.
- Page·Section의 역할과 코드 배치는 [저장소 구조](../engineering/architecture.md#화면과-기능을-조립해요)를 따라요.
- 화면 배치와 서비스 전용 스타일은 Emotion으로 구현해요.
- Vite의 React Compiler Babel 통합으로 자동 메모이제이션을 활용해요. 새로운 코드에서 `useMemo`, `useCallback`을 기본적으로 금지하고 [unipie/no-manual-memoization](../../apps/web/eslint-rules/no-manual-memoization.mjs)으로 검사해요. 외부 라이브러리의 참조 안정성 계약처럼 수동 메모이제이션이 실제로 필요하면 구체적인 이유와 함께 해당 규칙의 예외를 필요한 위치에만 적용해요. [React Compiler의 메모이제이션 가이드](https://react.dev/blog/2025/10/07/react-compiler-1)
- 환경 변수는 `src/shared/config/env.d.ts`에서 공개 변수의 타입을 관리해요.
- 뷰포트에 따라 화면이 달라져도 정보의 우선순위와 주요 행동은 유지해요. 좁은 화면에서 내용이 줄바꿈되고 주요 컨트롤을 조작할 수 있는지 확인해요.
- 독립적인 Section은 필요한 데이터의 로딩과 오류 상태를 유지해요. 함께 준비되어야 의미가 있는 데이터는 동일한 로딩 경계에서 처리해요. 로딩 전후 콘텐츠의 크기 차이와 화면 이동을 줄여요.
- UI를 구현할 때 [접근성 지침](../engineering/accessibility.md#웹에서는-html의-의미와-키보드-동작을-활용해요)의 웹 기준을 적용해요.

## 서버 렌더링(SSR)

웹은 Vite의 서버·클라이언트 빌드를 분리하고 TanStack Router의 SSR 요청 처리와 하이드레이션을 사용해요. 빌드 결과는 브라우저용 `dist/client/`와 서버용 `dist/server/`에 생성해요.

SSR HTTP 서버의 책임은 프론트엔드 HTML 렌더링과 정적 에셋 제공이에요. 백엔드 연동 시 서비스 API는 확정된 계약에 따라 `src/shared/api/`의 통신 클라이언트와 기능별 API 함수로 연결해요. SSR 라우트 로더에서 백엔드로 요청할 때는 서버가 접근할 수 있는 절대 API 주소를 사용하고 인증 정보는 현재 요청 범위에서 전달해요. 백엔드 주소와 인증 방식은 연동 단계에서 확정해요.

- `ssr/server/`와 `ssr/shared/`는 Vite 변환 없이 실행할 수 있도록 Node.js용 `tsconfig.json`의 `NodeNext` 모듈 해석과 `erasableSyntaxOnly`를 적용해요. 내부 런타임 상대 import는 `.ts` 확장자를 쓰고 JSON을 직접 import할 때는 Node.js의 JSON 모듈 규칙을 따라요. JSX는 Vite가 처리하는 코드에서 사용하고 타입 상수 선언은 [공통 컨벤션](../engineering/conventions.md#상수와-리터럴-타입을-정의해요)을 따라요. Node 실행 코드의 경로와 문법은 전용 설정과 ESLint로 검사해요.
- Node.js 내장 모듈은 `ssr/server/`, `ssr/rendering/`, 서버 렌더 엔트리 같은 서버 전용 코드에서 사용해요. 브라우저에서 실행될 수 있는 코드의 실행 import, re-export와 정적으로 식별 가능한 동적 로드는 공통 AST 규칙으로 검사해요. 비밀 환경 변수와 요청별 인증 정보도 서버 범위에서 관리해요.
- 개발 서버는 Vite Environment API의 SSR ModuleRunner로 서버 엔트리를 불러오고 변경된 모듈을 반영해요. 브라우저는 React Fast Refresh를 사용하고, TanStack Router의 브라우저 전용 라우트 HMR 코드는 SSR 환경과의 호환성을 위해 비활성화해요. 프로덕션에서는 `dist/client`의 에셋과 `dist/server`의 렌더 함수를 사용해요.
- 서버와 클라이언트가 같은 라우트 트리와 화면 컴포넌트를 사용해요. 컴포넌트와 모듈 초기화 과정에서는 브라우저 전용 API(`window`, `document`, `localStorage` 등)에 직접 접근하지 않아요. 브라우저 전용 처리는 `useEffect`나 `import.meta.env.SSR` 분기로 격리하고 첫 렌더 결과가 양쪽에서 일치하도록 해요.
- SSR 요청마다 Router, QueryClient, Emotion 캐시를 새로 생성해요. 서버에서 사용할 Zustand 상태나 인증 정보도 요청 범위에 두고 Axios의 공통 인스턴스에 사용자별 인증 헤더를 저장하지 않아요.
- 첫 HTML에 필요한 서버 데이터는 라우트 로더에서 준비하고, TanStack Query SSR 연동으로 성공 상태의 Query만 하이드레이션해요. 공개 가능한 상태만 HTML에 포함하고 민감한 값이나 비밀 환경 변수는 서버 범위에서 관리해요. TanStack Router의 직렬화를 사용해요.
- 초기에는 비스트리밍 HTTP 응답으로 전체 HTML을 제공해요. React 렌더링 완료까지 기다려 오류를 확인한 뒤 Emotion 초기 스타일을 문서 head에 삽입해요. ELI의 첫 화면 CSS는 `index.html`의 스타일시트 링크에서 제공해요. 새 ELI 컴포넌트를 설치하면 초기 HTML의 스타일도 확인해요.
- Vite의 `autoCodeSplitting: true`로 라우트 코드를 나누고 `cssCodeSplit: false`로 SSR 초기 문서의 CSS를 함께 제공해요. `ssr.noExternal`의 `@emotion/server`와 `codeSplittingOptions.addHmr: false`는 SSR 실행과 초기 스타일 제공에 필요한 설정이에요. 변경하면 HTML·스타일·하이드레이션·운영 서버를 함께 확인해요.
- 요청별 HTML은 기본적으로 `Cache-Control: no-store`로 응답해요. 등록되지 않은 경로는 HTTP 404, 라우트 로딩 및 렌더링 실패는 HTTP 500으로 처리해요. 서버의 500 응답은 공통 오류 화면으로 구성한 독립 HTML을 제공하고 오류 기록은 [디버깅 지침](../engineering/debugging.md#웹-ssr에서-확인해요)을 따라요. 오류 응답의 원본 상태와 하이드레이션 스크립트는 브라우저에 전달하지 않아요. 브라우저에서 발생하는 라우트 오류는 기본 `AppError` 화면에서 처리해요. HTTP 요청 단계의 실패에는 일반적인 500 오류 메시지를 응답해요.

참고 문서 [Vite SSR](https://vite.dev/guide/ssr.html), [TanStack Router SSR](https://tanstack.com/router/latest/docs/guide/ssr), [Vite SSR 아키텍처와 엔트리 분리](https://namju.kim/posts/vite-ssr-architecture-and-entry-separation/)

코드 분할, 정적 에셋, 빌드 설정을 변경할 때는 [번들링 지침](../engineering/bundling.md#웹은-브라우저와-ssr-산출물을-구분해요)을 확인해요.

## 검증

`apps/web`에서 다음 명령을 실행해요.

| 명령 | 역할 |
| --- | --- |
| `pnpm dev` | Vite SSR 개발 서버 실행 |
| `pnpm format:check` | 포맷 검사 |
| `pnpm lint` | ESLint 검사 |
| `pnpm test:lint-rules` | 웹 전용 AST 규칙과 SSR 의존성 경계 검사 |
| `pnpm typecheck` | 라우트 타입 생성, Vite 앱과 Node SSR의 TypeScript 검사 |
| `pnpm build` | 클라이언트·SSR 서버 프로덕션 빌드 |
| `pnpm start`, `pnpm preview` | 빌드한 SSR 서버 실행 |
| `pnpm test:ssr` | 초기 HTML·요청 격리·404 및 500 응답·오류 로그·운영 HTTP 서버 검사 |
| `pnpm check` | 전체 기본 검사 |

변경한 화면을 브라우저에서 실행해 실제 동작을 확인해요. SSR 변경은 JavaScript 실행 전 HTML·스타일, 하이드레이션 이후 화면 동작, 브라우저 오류와 정적 에셋 응답을 개발 서버와 프로덕션 서버에서 확인해요. 라우팅 변경은 URL 직접 접근·새로고침·앞뒤 탐색으로 검증해요. UI 변경은 [접근성 검증](../engineering/accessibility.md#자동-검사와-실제-조작을-함께-확인해요)을 함께 확인해요.

SSR 오류, 하이드레이션 경고와 렌더링 성능 문제를 확인할 때는 [웹 디버깅 지침](../engineering/debugging.md#웹-ssr에서-확인해요)을 따라요.
