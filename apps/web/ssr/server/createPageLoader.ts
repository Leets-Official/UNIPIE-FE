import { readFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import express from 'express';
import type { Express } from 'express';
import type { RenderPage } from '../shared/renderContract.ts';

type ServerEntry = { render: RenderPage };
type Page = { template: string; entry: ServerEntry };
export type PageLoader = (url: string) => Page | Promise<Page>;

const root = fileURLToPath(new URL('../../', import.meta.url));
const clientDirectory = resolve(root, 'dist/client');

// 개발에서는 Vite의 SSR ModuleRunner를, 운영에서는 빌드 결과물을 사용해요.
export async function createPageLoader(
  app: Express,
  server: Server,
  production: boolean,
): Promise<PageLoader> {
  if (production) {
    const serveStatic = express.static(clientDirectory, { index: false, redirect: false });
    app.use((req, res, next) => {
      // HTML 템플릿은 URL 인코딩이나 대소문자가 달라도 직접 제공하지 않아요.
      let assetPath: string;
      try {
        assetPath = resolve(clientDirectory, `.${decodeURIComponent(req.path)}`);
      } catch {
        res.sendStatus(400);
        return;
      }
      if (assetPath.toLowerCase() === resolve(clientDirectory, 'index.html').toLowerCase()) {
        return next();
      }
      serveStatic(req, res, next);
    });

    const template = await readFile(resolve(clientDirectory, 'index.html'), 'utf8');
    const entry = (await import(
      new URL('../../dist/server/entry-server.js', import.meta.url).href
    )) as ServerEntry;

    return () => ({ template, entry });
  }

  const { createServer: createViteServer, isRunnableDevEnvironment } = await import('vite');
  const vite = await createViteServer({
    root,
    appType: 'custom',
    server: { middlewareMode: true, ws: { server } },
  });
  const ssrEnvironment = vite.environments.ssr;
  if (!ssrEnvironment || !isRunnableDevEnvironment(ssrEnvironment)) {
    throw new Error('Vite SSR 환경을 실행할 수 없어요.');
  }
  app.use(vite.middlewares);

  return async (url: string) => ({
    template: await vite.transformIndexHtml(
      url,
      await readFile(resolve(root, 'index.html'), 'utf8'),
    ),
    entry: await ssrEnvironment.runner.import<ServerEntry>('/ssr/entry-server.tsx'),
  });
}
