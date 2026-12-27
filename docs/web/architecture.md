# 웹 폴더 구조와 의존 방향

웹 코드와 설정은 `apps/web`에 둬요. 화면과 기능의 배치 기준은 [저장소 구조](../engineering/architecture.md#화면과-기능을-조립해요)를 따라요.

## 파일과 폴더의 역할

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

`ssr/`에는 SSR과 하이드레이션에 필요한 코드만 배치해요. `src/application/`에는 웹 전체의 라우터, Provider와 캐시 구성을 두고 `src/routes/`에서 개별 라우트를 정의해요.

## 진입점에서 화면까지의 의존 방향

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
 routeTree.gen.ts → routes/ → layouts/ · pages/
                                  ↓
                               features/
                                  ↓
                                shared/
```

- `ssr/server/`는 렌더 진입점을 Vite 또는 운영 서버 번들로 불러와요. Node.js 실행 코드에서 참조하는 공통 계약·보조 코드는 `ssr/shared/`에 두고 두 실행 환경에서 사용할 수 있게 작성해요.
- 두 진입점이 `createSsrRouter`와 공통 초기화 모듈을 사용해요. 서버 진입점은 `ssr/rendering/`에도 연결할 수 있어요. SSR 공통 모듈은 `ssr/`에 두고 서버 전용 렌더링 모듈과 Node.js 실행 코드는 각자의 하위 폴더에 배치해요.
- `application/`의 Provider와 초기화 보조 모듈은 같은 폴더에서 함께 사용하고 공통 라우터는 Provider와 생성된 라우트 트리를 참조해요. 화면과 기능은 초기화 코드에 역으로 의존하지 않아요. 새 Provider나 SSR 보조 모듈을 추가할 때 해당 폴더의 ESLint 경계를 유지해요.

실행 환경별 제약은 [SSR 지침](ssr.md), 화면 연결은 [라우팅 지침](routing.md)을 확인해요.
