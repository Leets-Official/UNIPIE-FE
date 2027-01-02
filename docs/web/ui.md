# 웹 UI와 컴포넌트

[공통 코드 품질 지침](../engineering/code-quality.md)과 [웹 접근성 기준](../engineering/accessibility.md#웹에서는-html의-의미와-키보드-동작을-활용해요)을 함께 적용해요. 화면을 라우트에 연결할 때는 [페이지 추가 방법](routing.md)을 확인해요.

## 화면을 구성해요

- Page·Section의 역할과 코드 배치는 [저장소 구조](../engineering/architecture.md#화면과-기능을-조립해요)를 따라요.
- 화면 배치와 서비스 전용 스타일은 Emotion으로 구현해요.
- [웹 글꼴 설정](../../apps/web/src/shared/ui/typography.css)에서 Pretendard Variable의 WOFF2를 불러오고 ELI의 `--eli-font-family-sans`를 본문에 적용해요. 글꼴을 변경하면 브라우저에서 실제 렌더링 글꼴과 네트워크 요청을 확인해요.
- 뷰포트에 따라 화면이 달라져도 정보의 우선순위와 주요 행동은 유지해요. 좁은 화면에서 내용이 줄바꿈되고 주요 컨트롤을 조작할 수 있는지 확인해요.
- 독립적인 Section은 필요한 데이터의 로딩과 오류 상태를 유지해요. 함께 준비되어야 의미가 있는 데이터는 동일한 로딩 경계에서 처리해요. 로딩 전후 콘텐츠의 크기 차이와 화면 이동을 줄여요.

## React Compiler를 사용해요

Vite의 React Compiler Babel 통합으로 자동 메모이제이션을 활용해요. 새로운 코드에서 `useMemo`, `useCallback`을 기본적으로 금지하고 [unipie/no-manual-memoization](../../apps/web/eslint-rules/no-manual-memoization.mjs)으로 검사해요. 외부 라이브러리의 참조 안정성 계약처럼 수동 메모이제이션이 실제로 필요하면 구체적인 이유와 함께 해당 규칙의 예외를 필요한 위치에만 적용해요. [React Compiler의 메모이제이션 가이드](https://react.dev/blog/2025/10/07/react-compiler-1)

컴포넌트의 첫 렌더와 브라우저 전용 API 사용 기준은 [SSR 지침](ssr.md)을 따라요. 화면을 변경하면 [웹 검증](verification.md)에서 UI 항목을 확인해요.
