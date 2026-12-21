import type { Href } from 'expo-router';
import { z } from 'zod';

export const homeRouteParams = z.object({ confirmed: z.literal('true').optional() });

// 화면 구현과 분리해 여러 화면에서 사용할 수 있는 타입 안전 이동 계약이에요.
export function createHomeHref(params: z.input<typeof homeRouteParams> = {}) {
  return { pathname: '/', params } satisfies Href;
}
