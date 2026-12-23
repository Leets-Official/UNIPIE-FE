import type { RequestHandler } from 'express';
import type { PageLoader } from './createPageLoader.ts';
import { logSsrError } from '../shared/logSsrError.ts';

// Express 요청과 Web Request·Response 사이의 변환을 담당해요.
export function createSsrRequestHandler(loadPage: PageLoader): RequestHandler {
  return async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      res.sendStatus(405);
      return;
    }

    const controller = new AbortController();
    res.once('close', () => {
      if (!res.writableEnded) {
        controller.abort();
      }
    });

    try {
      const headers = new Headers();
      for (const [name, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') {
          headers.set(name, value);
        } else {
          for (const item of value ?? []) {
            headers.append(name, item);
          }
        }
      }
      const origin = `${req.protocol}://${req.get('host') ?? 'localhost'}`;
      const request = new Request(`${origin}${req.originalUrl}`, {
        method: req.method,
        headers,
        signal: controller.signal,
      });

      const { template, entry } = await loadPage(req.originalUrl);
      const response = await entry.render(request, template);
      const body = await response.text();
      if (controller.signal.aborted) {
        return;
      }

      // 동일한 HTML 응답을 다른 요청에서 재사용하지 않도록 해요.
      res.setHeader('Cache-Control', 'no-store');
      response.headers.forEach((value, name) => {
        if (name !== 'set-cookie') {
          res.setHeader(name, value);
        }
      });
      const cookies = response.headers.getSetCookie();
      if (cookies.length) {
        res.setHeader('Set-Cookie', cookies);
      }
      res.status(response.status).send(body);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }
      logSsrError('http', error);
      res.setHeader('Cache-Control', 'no-store');
      res.status(500).type('text/plain').send('페이지를 렌더링할 수 없어요.');
    }
  };
}
