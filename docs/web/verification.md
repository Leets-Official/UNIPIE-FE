# 웹 실행과 검증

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

## 변경 범위에 따라 브라우저에서 확인해요

- [라우팅](routing.md)을 변경하면 URL 직접 접근, 새로고침과 앞뒤 탐색을 확인해요. 공통 메뉴가 있는 화면은 링크와 선택 상태도 확인해요.
- [SSR 설정](ssr.md)을 변경하면 개발 서버와 프로덕션 서버에서 JavaScript 실행 전 HTML과 스타일을 확인해요. 하이드레이션 이후 화면 동작, 브라우저 오류와 정적 에셋 응답도 확인해요.
- [UI](ui.md)를 변경하면 실제 화면 동작과 [접근성 검증](../engineering/accessibility.md#자동-검사와-실제-조작을-함께-확인해요)을 함께 확인해요.

SSR 오류, 하이드레이션 경고와 렌더링 성능 문제를 확인할 때는 [웹 디버깅 지침](../engineering/debugging.md#웹-ssr에서-확인해요)을 따라요.
