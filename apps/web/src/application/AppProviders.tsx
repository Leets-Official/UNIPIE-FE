import { StrictMode } from 'react';
import type { PropsWithChildren } from 'react';
import type { EmotionCache } from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { QueryClientProvider } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';

type AppProvidersProps = PropsWithChildren<{
  emotionCache: EmotionCache;
  queryClient: QueryClient;
}>;

// 서버와 브라우저가 같은 Provider 구조와 전달받은 캐시를 사용해요.
export function AppProviders({ emotionCache, queryClient, children }: AppProvidersProps) {
  return (
    <StrictMode>
      <CacheProvider value={emotionCache}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </CacheProvider>
    </StrictMode>
  );
}
