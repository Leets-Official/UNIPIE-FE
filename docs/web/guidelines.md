# 웹 프론트엔드 지침

웹 구현은 `apps/web`에 둬요.

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프레임워크·빌드 | React, Vite, React Compiler |
| 패키지 매니저 | pnpm |
| UI·스타일 | ELI Design, Emotion |
| 라우팅 | TanStack Router 파일 기반 라우팅 |
| HTTP 통신 | Axios |
| 클라이언트 상태 | Zustand |
| 서버 상태 | TanStack Query |
| 데이터 검증 | Zod |

의존성 설치는 `apps/web`에서 `packageManager`에 고정된 pnpm으로 실행해요. `pnpm-lock.yaml`을 함께 관리하고 고정 설치는 `pnpm install --frozen-lockfile`로 확인해요. `VITE_API_BASE_URL`은 서버 주소가 확정되면 대상 환경의 설정에 입력해요. 상태와 데이터 검증의 공통 기준은 [공통 컨벤션](../engineering/conventions.md)을 따라요.

## 구현 기준

- `src/routes`의 라우트 파일은 경로와 URL 파라미터를 정의하고 `src/pages`의 화면 컴포넌트를 연결해요. 생성된 경로 타입으로 화면 이동을 검사하고 `validateSearch` 등 입력 경계에서 Zod로 외부 값을 검증해요.
- 최종 Page 컴포넌트는 화면의 Section을 조립해요. 화면에 종속된 UI·Hook·API는 해당 Page에 두고 여러 화면에서 사용하는 기능은 `src/features`로 이동해요.
- 화면 배치와 서비스 전용 스타일은 Emotion으로 구현해요.
- Vite의 React Compiler Babel 통합으로 자동 메모이제이션을 활용해요. 새로운 코드에서 `useMemo`, `useCallback`을 기본적으로 금지하고 [unipie/no-manual-memoization](../../apps/web/eslint-rules/no-manual-memoization.mjs)으로 검사해요. 외부 라이브러리의 참조 안정성 계약처럼 수동 메모이제이션이 실제로 필요하면 구체적인 이유와 함께 해당 규칙의 예외를 필요한 위치에만 적용해요. [React Compiler의 메모이제이션 가이드](https://react.dev/blog/2025/10/07/react-compiler-1)
- 환경 변수는 `src/shared/config/env.d.ts`에서 공개 변수의 타입을 관리해요.
- 뷰포트에 따라 화면이 달라져도 정보의 우선순위와 주요 행동은 유지해요. 좁은 화면에서 내용이 줄바꿈되고 주요 컨트롤을 조작할 수 있는지 확인해요.
- 독립적인 Section은 필요한 데이터의 로딩과 오류 상태를 유지해요. 함께 준비되어야 의미가 있는 데이터는 동일한 로딩 경계에서 처리해요. 로딩 전후 콘텐츠의 크기 차이와 화면 이동을 줄여요.
- 인터랙션이 있는 UI는 키보드로 접근할 수 있게 하고, 포커스 위치를 화면에서 식별할 수 있게 해요. 오버레이를 닫을 때는 기존 흐름을 이어갈 수 있는 위치로 포커스를 돌려줘요.

## 검증

`apps/web`에서 다음 명령을 실행해요.

| 명령 | 역할 |
| --- | --- |
| `pnpm dev` | 웹 개발 서버 실행 |
| `pnpm format:check` | 포맷 검사 |
| `pnpm lint` | ESLint 검사 |
| `pnpm test:lint-rules` | 웹 전용 AST 규칙 검사 |
| `pnpm typecheck` | 라우트 타입 생성 및 TypeScript 검사 |
| `pnpm build` | 프로덕션 빌드 |
| `pnpm check` | 전체 기본 검사 |

변경한 화면을 브라우저에서 실행해 실제 동작을 확인해요. 라우팅 변경은 URL 직접 접근·새로고침·앞뒤 탐색으로 검증해요. 반응형이나 상호작용을 변경하면 좁은 화면과 넓은 화면의 렌더링·클릭·키보드 조작을 확인해요.
