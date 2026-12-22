import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, Outlet, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: Outlet,
  shellComponent: RootShell,
  notFoundComponent: () => <main>페이지를 찾을 수 없어요.</main>,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Scripts />
    </>
  );
}
