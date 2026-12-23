import type { EmotionCache } from '@emotion/cache';
import createEmotionServer from '@emotion/server/create-instance';
import type { AnyRouter } from '@tanstack/react-router';
import {
  createRequestHandler,
  getSsrStatus,
  renderSsrHtmlResponse,
  RouterServer,
} from '@tanstack/react-router/ssr/server';
import { renderToReadableStream, renderToStaticMarkup } from 'react-dom/server';
import { AppError } from '@/application/AppError';
import { createEmotionCache } from '@/application/createEmotionCache';
import { logSsrError } from '../shared/logSsrError';

// 500 응답에는 공통 오류 화면만 제공해 라우트의 오류와 캐시가 브라우저에 전달되지 않게 해요.
function createErrorResponse() {
  const html = renderToStaticMarkup(
    <html lang="ko">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Unipie</title>
      </head>
      <body>
        <AppError />
      </body>
    </html>,
  );

  return new Response(`<!doctype html>${html}`, {
    status: 500,
    headers: { 'Content-Type': 'text/html; charset=UTF-8', 'Cache-Control': 'no-store' },
  });
}

export async function renderPage<TRouter extends AnyRouter>(
  request: Request,
  template: string,
  createRouter: (cache: EmotionCache) => TRouter,
): Promise<Response> {
  try {
    const cache = createEmotionCache();
    const { extractCriticalToChunks, constructStyleTagsFromChunks } = createEmotionServer(cache);
    const handler = createRequestHandler({ request, createRouter: () => createRouter(cache) });

    return await handler(async ({ router, responseHeaders }) => {
      if (getSsrStatus(router) >= 500) {
        for (const match of router.state.matches) {
          if (match.status === 'error') {
            logSsrError('route', match.error, match.routeId);
          }
        }
        return createErrorResponse();
      }

      let renderFailed = false;

      // React 렌더링을 끝까지 기다려 Suspense 내부 오류도 확인한 뒤 전체 HTML을 응답해요.
      const stream = await renderToReadableStream(<RouterServer router={router} />, {
        signal: request.signal,
        onError(error) {
          renderFailed = true;
          if (!request.signal.aborted) {
            logSsrError('render', error);
          }
        },
      });
      await stream.allReady;
      const markup = await new Response(stream).text();
      if (renderFailed) {
        return createErrorResponse();
      }

      const response = await renderSsrHtmlResponse({
        router,
        responseHeaders,
        render: () => {
          const styles = constructStyleTagsFromChunks(extractCriticalToChunks(markup));

          // TanStack Router가 문서의 doctype과 하이드레이션 데이터를 처리해요.
          return template
            .replace(/^<!doctype html>\s*/i, '')
            .replace('<!--emotion-styles-->', () => styles)
            .replace('<!--ssr-outlet-->', () => markup);
        },
      });

      return response.status >= 500 ? createErrorResponse() : response;
    });
  } catch (error) {
    if (request.signal.aborted) {
      throw error;
    }
    logSsrError('request', error);
    return createErrorResponse();
  }
}
