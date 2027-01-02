# 웹 라우팅과 페이지 추가

`src/routes/`에서 경로와 URL 파라미터를 정의하고 `src/pages/`의 화면을 연결해요. 화면 구성은 [UI 지침](ui.md)을 따라요.

## 공통 레이아웃에 페이지를 추가해요

공통 레이아웃에 새 페이지를 추가할 때는 화면 파일과 라우트 파일을 하나씩 작성해요. 메뉴에 표시할 페이지는 라우트에서 이름과 순서도 함께 지정해요.

| 라우트 파일 | 브라우저 주소 | 역할 |
| --- | --- | --- |
| `src/routes/__root.tsx` | 전체 경로 | 최상위 Outlet, 스크립트와 404 화면 |
| `src/routes/_common.tsx` | 경로 추가 없음 | `CommonLayout` 연결과 공통 메뉴 타입 선언 |
| `src/routes/_common/index.tsx` | `/` | `HomePage` 연결 |
| `src/routes/_common/example/index.tsx` | `/example` | `ExamplePage` 연결과 `confirmed` 검색 파라미터 검증 |
| `src/routes/_common/example/detail.tsx` | `/example/detail` | `ExampleDetailPage` 연결 |

앞에 밑줄이 붙은 `_common`은 라우트 ID에만 들어가요. 예를 들어 `createFileRoute('/_common/example/')`로 등록한 화면은 `<Link to="/example">`로 이동해요. [TanStack Router의 경로 없는 레이아웃](https://tanstack.com/router/latest/docs/routing/routing-concepts#pathless-layout-routes)

같은 레이아웃에 `/example/preview`를 추가하는 예시예요.

1. `src/pages/example/ExamplePreviewPage.tsx`에 화면을 작성해요. [CommonLayout](../../apps/web/src/layouts/CommonLayout.tsx)이 `main`과 `Outlet`을 제공해요.

   ```tsx
   export function ExamplePreviewPage() {
     return <h1>예시 미리보기</h1>;
   }
   ```

2. `src/routes/_common/example/preview.tsx`에서 화면을 연결해요. 메뉴에 표시할 때만 `staticData.commonMenu`를 추가해요.

   ```tsx
   import { createFileRoute } from '@tanstack/react-router';
   import { ExamplePreviewPage } from '@/pages/example/ExamplePreviewPage';

   export const Route = createFileRoute('/_common/example/preview')({
     staticData: { commonMenu: { label: '예시 미리보기', order: 4 } },
     component: ExamplePreviewPage,
   });
   ```

3. `apps/web`에서 `pnpm dev`로 실행하고 `/example/preview`에 접속해요. [웹 검증](verification.md)의 라우팅 항목을 확인하고 `pnpm check`를 실행해요.

## 레이아웃과 메뉴 노출을 정해요

`CommonLayout`은 `commonMenu`가 있는 라우트의 이동 경로를 읽어 `order`가 작은 순서로 링크를 만들어요. 현재 메뉴는 검색 파라미터를 제외한 경로가 정확히 일치할 때 선택돼요. 필수 파라미터가 있는 페이지는 필요한 값을 아는 화면에서 `Link`로 연결해요. [TanStack Router 정적 라우트 데이터](https://tanstack.com/router/latest/docs/guide/static-route-data)

공통 레이아웃을 유지하면서 메뉴에서만 숨기려면 `_common/` 아래에 라우트를 두고 `commonMenu`를 생략해요. 공통 레이아웃 밖에 둘 페이지는 `src/routes/` 아래에서 `_common/`과 별도로 등록해요. URL에도 공통 접두사가 필요한 경우에는 밑줄 없이 `group.tsx`와 `group/`처럼 구성해요.

## 경로 타입과 외부 입력을 검증해요

`tsr.config.json`에서 라우트 트리의 생성 위치를 관리해요. `pnpm typecheck`로 `src/application/routeTree.gen.ts`를 갱신하고 생성된 타입으로 화면 이동을 검사해요. 생성 파일은 직접 수정하지 않아요.

URL에서 들어오는 값은 Zod로 검증해요. 검색 파라미터는 `validateSearch`에서 검증하고 화면에는 검증한 값을 전달해요. [예시 라우트](../../apps/web/src/routes/_common/example/index.tsx)에서 `confirmed`를 처리하는 예시를 확인해요.

첫 HTML에 필요한 데이터를 불러올 때는 [SSR 요청 처리](ssr.md#요청별-상태와-첫-렌더)를 확인해요.
