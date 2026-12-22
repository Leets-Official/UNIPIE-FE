import createCache from '@emotion/cache';

// 동일한 캐시 키로 서버 스타일과 브라우저 하이드레이션을 연결해요.
export function createEmotionCache() {
  return createCache({ key: 'unipie' });
}
