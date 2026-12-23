import { hydrateRoot } from 'react-dom/client';
import { RouterClient } from '@tanstack/react-router/ssr/client';
import { createEmotionCache } from '@/application/createEmotionCache';
import { createSsrRouter } from './createSsrRouter';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('애플리케이션 루트 요소를 찾을 수 없어요.');
}

const router = createSsrRouter(createEmotionCache());

hydrateRoot(rootElement, <RouterClient router={router} />);
