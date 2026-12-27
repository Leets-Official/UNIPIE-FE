# 웹 서버 렌더링과 하이드레이션

웹은 Vite의 서버·클라이언트 빌드를 분리하고 TanStack Router의 SSR 요청 처리와 하이드레이션을 사용해요. 빌드 결과는 브라우저용 `dist/client/`와 서버용 `dist/server/`에 생성해요.

## HTTP 서버와 API 연동

SSR HTTP 서버의 책임은 프론트엔드 HTML 렌더링과 정적 에셋 제공이에요. 백엔드 연동 시 서비스 API는 확정된 계약에 따라 `src/shared/api/`의 통신 클라이언트와 기능별 API 함수로 연결해요. SSR 라우트 로더에서 백엔드로 요청할 때는 서버가 접근할 수 있는 절대 API 주소를 사용하고 인증 정보는 현재 요청 범위에서 전달해요. 백엔드 주소와 인증 방식은 연동 단계에서 확정해요.

## Node.js와 Vite의 실행 환경

- `ssr/server/`와 `ssr/shared/`는 Vite 변환 없이 실행할 수 있도록 Node.js용 `tsconfig.json`의 `NodeNext` 모듈 해석과 `erasableSyntaxOnly`를 적용해요. 내부 런타임 상대 import는 `.ts` 확장자를 쓰고 JSON을 직접 import할 때는 Node.js의 JSON 모듈 규칙을 따라요. JSX는 Vite가 처리하는 코드에서 사용하고 타입 상수 선언은 [공통 컨벤션](../engineering/conventions.md#상수와-리터럴-타입을-정의해요)을 따라요. Node 실행 코드의 경로와 문법은 전용 설정과 ESLint로 검사해요.
- Node.js 내장 모듈은 `ssr/server/`, `ssr/rendering/`, 서버 렌더 엔트리 같은 서버 전용 코드에서 사용해요. 브라우저에서 실행될 수 있는 코드의 실행 import, re-export와 정적으로 식별 가능한 동적 로드는 공통 AST 규칙으로 검사해요. 비밀 환경 변수와 요청별 인증 정보도 서버 범위에서 관리해요.
- 개발 서버는 Vite Environment API의 SSR ModuleRunner로 서버 엔트리를 불러오고 변경된 모듈을 반영해요. 브라우저는 React Fast Refresh를 사용하고, TanStack Router의 브라우저 전용 라우트 HMR 코드는 SSR 환경과의 호환성을 위해 비활성화해요. 프로덕션에서는 `dist/client`의 에셋과 `dist/server`의 렌더 함수를 사용해요.

## 요청별 상태와 첫 렌더

- 서버와 클라이언트가 같은 라우트 트리와 화면 컴포넌트를 사용해요. 컴포넌트와 모듈 초기화 과정에서는 브라우저 전용 API(`window`, `document`, `localStorage` 등)에 직접 접근하지 않아요. 브라우저 전용 처리는 `useEffect`나 `import.meta.env.SSR` 분기로 격리하고 첫 렌더 결과가 양쪽에서 일치하도록 해요.
- SSR 요청마다 Router, QueryClient, Emotion 캐시를 새로 생성해요. 서버에서 사용할 Zustand 상태나 인증 정보도 요청 범위에 두고 Axios의 공통 인스턴스에 사용자별 인증 헤더를 저장하지 않아요.
- 첫 HTML에 필요한 서버 데이터는 라우트 로더에서 준비하고, TanStack Query SSR 연동으로 성공 상태의 Query만 하이드레이션해요. 공개 가능한 상태만 HTML에 포함하고 민감한 값이나 비밀 환경 변수는 서버 범위에서 관리해요. TanStack Router의 직렬화를 사용해요.

## HTML과 스타일 제공

- 초기에는 비스트리밍 HTTP 응답으로 전체 HTML을 제공해요. React 렌더링 완료까지 기다려 오류를 확인한 뒤 Emotion 초기 스타일을 문서 head에 삽입해요. ELI의 첫 화면 CSS는 `index.html`의 스타일시트 링크에서 제공해요. 새 ELI 컴포넌트를 설치하면 초기 HTML의 스타일도 확인해요.
- Vite의 `autoCodeSplitting: true`로 라우트 코드를 나누고 `cssCodeSplit: false`로 SSR 초기 문서의 CSS를 함께 제공해요. `ssr.noExternal`의 `@emotion/server`와 `codeSplittingOptions.addHmr: false`는 SSR 실행과 초기 스타일 제공에 필요한 설정이에요. 변경하면 HTML·스타일·하이드레이션·운영 서버를 함께 확인해요.

## HTTP 응답과 오류 처리

- 요청별 HTML은 기본적으로 `Cache-Control: no-store`로 응답해요. 등록되지 않은 경로는 HTTP 404, 라우트 로딩 및 렌더링 실패는 HTTP 500으로 처리해요. 서버의 500 응답은 공통 오류 화면으로 구성한 독립 HTML을 제공하고 오류 기록은 [디버깅 지침](../engineering/debugging.md#웹-ssr에서-확인해요)을 따라요. 오류 응답의 원본 상태와 하이드레이션 스크립트는 브라우저에 전달하지 않아요. 브라우저에서 발생하는 라우트 오류는 기본 `AppError` 화면에서 처리해요. HTTP 요청 단계의 실패에는 일반적인 500 오류 메시지를 응답해요.

참고 문서 [Vite SSR](https://vite.dev/guide/ssr.html), [TanStack Router SSR](https://tanstack.com/router/latest/docs/guide/ssr), [Vite SSR 아키텍처와 엔트리 분리](https://namju.kim/posts/vite-ssr-architecture-and-entry-separation/)

코드 분할, 정적 에셋, 빌드 설정을 변경할 때는 [번들링 지침](../engineering/bundling.md#웹은-브라우저와-ssr-산출물을-구분해요)을 확인해요.

서버 코드의 위치는 [웹 폴더 구조](architecture.md), 변경 후 확인할 항목은 [웹 검증](verification.md)을 따라요.
