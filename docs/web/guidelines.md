# 웹 프론트엔드 지침

웹 구현은 `apps/web`에 둬요. 작업에 해당하는 지침을 확인해요.

| 작업 | 지침 |
| --- | --- |
| 폴더 배치, 초기화 코드와 의존 방향 | [웹 구조](architecture.md) |
| 페이지 추가, 공통 레이아웃과 메뉴, URL 검증 | [라우팅](routing.md) |
| 화면 구성, 스타일, 로딩과 React Compiler | [UI](ui.md) |
| 서버 실행, 요청별 상태, 하이드레이션과 오류 처리 | [SSR](ssr.md) |
| 개발 서버, 코드 검사, 빌드와 브라우저 확인 | [실행과 검증](verification.md) |

## 기술 스택과 개발 환경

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

의존성 설치는 `apps/web`에서 `packageManager`에 고정된 pnpm으로 실행해요. 고정 설치와 도구 버전 확인 방법은 [개발 시작](../initial-plan.md#개발-시작)을 따라요.

`VITE_API_BASE_URL`은 서버 주소가 확정되면 대상 환경의 설정에 입력해요. 공개 환경 변수의 타입은 `src/shared/config/env.d.ts`에서 관리해요.

상태와 데이터 검증의 공통 기준은 [공통 컨벤션](../engineering/conventions.md)을 따라요.
