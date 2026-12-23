type SsrStage = 'route' | 'render' | 'request' | 'http';

// 오류에 포함된 요청 본문·헤더·메시지를 출력하지 않고 안전한 진단 정보만 남겨요.
export function logSsrError(stage: SsrStage, error: unknown, routeId?: string) {
  let errorKind = 'Unknown';
  if (error instanceof Error) {
    errorKind = 'Error';
  }
  if (error instanceof TypeError) {
    errorKind = 'TypeError';
  }
  if (error instanceof RangeError) {
    errorKind = 'RangeError';
  }
  if (error instanceof SyntaxError) {
    errorKind = 'SyntaxError';
  }

  console.error('SSR 오류', { stage, errorKind, routeId });
}
