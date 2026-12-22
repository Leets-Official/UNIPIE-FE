import type { EmotionCache } from '@emotion/cache';
import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { AppError } from './AppError';
import { AppProviders } from './AppProviders';
import { routeTree } from './routeTree.gen';

// 서버에서는 요청별, 브라우저에서는 초기 접속 시 한 번 생성해요.
export function createAppRouter(emotionCache: EmotionCache) {
  const queryClient = new QueryClient();

  return createRouter({
    routeTree,
    context: { queryClient },
    defaultErrorComponent: AppError,
    Wrap: ({ children }) => (
      <AppProviders emotionCache={emotionCache} queryClient={queryClient}>
        {children}
      </AppProviders>
    ),
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
