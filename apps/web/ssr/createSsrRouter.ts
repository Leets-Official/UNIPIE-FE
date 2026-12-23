import type { EmotionCache } from '@emotion/cache';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
import { createAppRouter } from '@/application/router';

// 서버 렌더링과 브라우저 하이드레이션에서 같은 Query SSR 연동을 사용해요.
export function createSsrRouter(emotionCache: EmotionCache) {
  const router = createAppRouter(emotionCache);
  setupRouterSsrQueryIntegration({
    router,
    queryClient: router.options.context.queryClient,
    wrapQueryClient: false,
    // 초기 HTML에는 로더에서 성공적으로 준비한 Query 데이터만 전달해요.
    dehydrateOptions: {
      shouldDehydrateQuery: (query) => query.state.status === 'success',
    },
  });
  return router;
}
