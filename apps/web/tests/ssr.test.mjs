import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import process from 'node:process';
import { test } from 'node:test';
import { clearTimeout, setTimeout } from 'node:timers';
import { URL } from 'node:url';
import { inspect } from 'node:util';
import { createSsrRequestHandler } from '../ssr/server/createSsrRequestHandler.ts';

process.env.NODE_ENV = 'production';

const { render, renderPage } = await import('../dist/server/entry-server.js');
const { createRootRoute, createRoute, createRouter, Outlet, Scripts } =
  await import('@tanstack/react-router');
const { createElement, Fragment } = await import('react');
const template = await readFile(new URL('../dist/client/index.html', import.meta.url), 'utf8');

async function renderUrl(path) {
  const response = await render(new globalThis.Request(`http://localhost${path}`), template);
  return { status: response.status, html: await response.text() };
}

test('초기 HTML에 화면, 스타일과 하이드레이션 데이터가 포함돼요', async () => {
  const { status, html } = await renderUrl('/example');
  assert.equal(status, 200);
  assert.match(html, /<h1>예시 페이지<\/h1>/);
  assert.match(html, /웹 개발 환경이 준비됐어요\./);
  assert.match(html, /class="eli-button"/);
  assert.match(html, /<style data-emotion="unipie /);
  assert.match(html, /<link rel="stylesheet"[^>]+href="\/assets\//);
  assert.match(html, /\$_TSR\.router=/);
  assert.doesNotMatch(html, /<!--ssr-outlet-->|<!--emotion-styles-->/);
});

test('홈의 초기 HTML에 세 영역과 개인 과제의 상태 5종이 표시돼요', async () => {
  const { status, html } = await renderUrl('/');
  assert.equal(status, 200);
  for (const title of ['개인 과제', '팀장 과제', '나의 팀']) {
    assert.match(html, new RegExp(`<h2[^>]*>${title}</h2>`));
  }
  for (const label of ['시작 전', '진행 중', '마감 지남', '완료', '지각 완료']) {
    assert.match(html, new RegExp(`data-tone="[a-z]+"[^>]*>${label}</span>`));
  }
  assert.match(html, /진행할 역할 3개 · 완료된 역할 2개/);
});

test('공통 레이아웃이 직접 접근한 페이지와 현재 메뉴를 초기 HTML에 표시해요', async () => {
  const routes = [
    ['/', '내 홈'],
    ['/example', '예시 페이지'],
    ['/example/detail', '예시 상세 페이지'],
  ];

  for (const [path, title] of routes) {
    const { status, html } = await renderUrl(
      path === '/example' ? '/example?confirmed=true' : path,
    );
    assert.equal(status, 200);
    const nav = html.match(/<nav aria-label="주요 메뉴">([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav);
    const links = [...nav.matchAll(/<a [^>]*href="([^"]+)"/g)].map((match) => match[1]);
    const exampleLinks = routes.map(([href]) => href);
    assert.deepEqual(
      links.filter((href) => exampleLinks.includes(href)),
      exampleLinks,
    );
    const current = nav.match(/<a [^>]*aria-current="page"[^>]*>/g);
    assert.equal(current?.length, 1);
    assert.ok(current[0].includes(`href="${path}"`));
    assert.equal(html.match(/<main\b/g)?.length, 1);
    assert.ok(html.includes(`<h1>${title}</h1>`));
  }
});

test('동시에 렌더링한 요청마다 검색 파라미터의 결과가 분리돼요', async () => {
  const [confirmed, initial, invalid] = await Promise.all([
    renderUrl('/example?confirmed=true'),
    renderUrl('/example'),
    renderUrl('/example?confirmed=invalid'),
  ]);
  for (const response of [confirmed, initial, invalid]) assert.equal(response.status, 200);
  assert.match(confirmed.html, /실행을 확인했어요\./);
  assert.doesNotMatch(confirmed.html, /웹 개발 환경이 준비됐어요\./);
  for (const { html } of [initial, invalid]) {
    assert.match(html, /웹 개발 환경이 준비됐어요\./);
    assert.doesNotMatch(html, /실행을 확인했어요\./);
  }
});

test('잘못된 외부 입력을 검증하고 등록되지 않은 경로는 404를 반환해요', async () => {
  const invalid = await renderUrl(
    '/example?confirmed=%3C%2Fscript%3E%3Cscript%3Ealert(1)%3C%2Fscript%3E',
  );
  assert.equal(invalid.status, 200);
  assert.match(invalid.html, /웹 개발 환경이 준비됐어요\./);
  assert.doesNotMatch(invalid.html, /<script>alert\(1\)<\/script>/);

  const notFound = await renderUrl('/unknown-route');
  assert.equal(notFound.status, 404);
  assert.match(notFound.html, /페이지를 찾을 수 없어요\./);
});

// 테스트용 라우터로 실제 렌더링 경로에 로더·컴포넌트 오류를 발생시켜요.
function createFailureRouter(options) {
  const rootRoute = createRootRoute({
    component: Outlet,
    shellComponent: ({ children }) =>
      createElement(Fragment, null, children, createElement(Scripts)),
  });
  const errorRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/failure',
    component: () => createElement('p', null, '정상 화면'),
    ...options,
  });

  return createRouter({ routeTree: rootRoute.addChildren([errorRoute]) });
}

test('로더와 컴포넌트 오류는 안전한 500 화면과 진단 정보를 남겨요', async (t) => {
  const logged = t.mock.method(globalThis.console, 'error', () => {});
  const detail = 'private SSR error detail';
  const failures = [
    {
      loader: () => {
        throw new Error(detail);
      },
    },
    {
      loader: () => {
        throw { detail, config: { headers: { Authorization: 'private SSR token' } } };
      },
    },
    {
      component: () => {
        throw new Error(detail);
      },
    },
  ];

  for (const options of failures) {
    const countBefore = logged.mock.callCount();
    const response = await renderPage(
      new globalThis.Request('http://localhost/failure'),
      template,
      () => createFailureRouter(options),
    );
    const html = await response.text();

    assert.equal(response.status, 500);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match(html, /페이지를 불러오지 못했어요\./);
    assert.doesNotMatch(html, /private SSR error detail|Show Error|\$_TSR|<script/);
    const loggedDetails = logged.mock.calls.slice(countBefore).flatMap((call) => call.arguments);
    assert.ok(loggedDetails.some((value) => value?.stage === 'route' || value?.stage === 'render'));
    assert.doesNotMatch(
      inspect(loggedDetails, { depth: null }),
      /private SSR error detail|private SSR token/,
    );
  }
});

test('HTTP 실행 단계 오류의 원본 요청 정보는 로그에 기록하지 않아요', async (t) => {
  const logged = t.mock.method(globalThis.console, 'error', () => {});
  const handler = createSsrRequestHandler(() => {
    throw new Error('private HTTP authorization');
  });
  const req = {
    method: 'GET',
    headers: {},
    protocol: 'http',
    get: () => 'localhost',
    originalUrl: '/',
  };
  const response = { status: 0, body: '', headers: {} };
  const res = {
    once() {},
    setHeader(name, value) {
      response.headers[name] = value;
    },
    status(code) {
      response.status = code;
      return this;
    },
    type() {
      return this;
    },
    send(body) {
      response.body = body;
    },
  };
  await handler(req, res);
  assert.equal(response.status, 500);
  assert.equal(response.headers['Cache-Control'], 'no-store');
  assert.equal(response.body, '페이지를 렌더링할 수 없어요.');
  assert.deepEqual(logged.mock.calls[0].arguments, [
    'SSR 오류',
    { stage: 'http', errorKind: 'Error', routeId: undefined },
  ]);
});

test('운영 Node SSR 서버가 HTML·정적 에셋·404 응답을 제공해요', { timeout: 10000 }, async (t) => {
  const server = spawn(
    process.execPath,
    ['ssr/server/index.ts', '--production', '--host', '127.0.0.1', '--port', '0'],
    { cwd: new URL('../', import.meta.url), stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const exited = once(server, 'exit');
  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) server.kill();
    await exited;
  });

  let output = '';
  let errors = '';
  server.stderr.setEncoding('utf8').on('data', (chunk) => {
    errors += chunk;
  });
  server.stdout.setEncoding('utf8');
  const base = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('SSR 서버 시작 시간 초과')), 8000);
    server.stdout.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/Unipie SSR: (http:\/\/127\.0\.0\.1:\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    server.once('exit', () => {
      clearTimeout(timer);
      reject(new Error(errors || 'SSR 서버가 종료됐어요.'));
    });
    server.once('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });

  const root = await globalThis.fetch(base);
  assert.equal(root.status, 200);
  assert.equal(root.headers.get('cache-control'), 'no-store');
  const html = await root.text();
  assert.match(html, /<h1>내 홈<\/h1>/);
  const style = html.match(/href="(\/assets\/[^"]+\.css)"/)?.[1];
  assert.ok(style);
  assert.equal((await globalThis.fetch(base + style)).status, 200);
  assert.equal((await globalThis.fetch(base + '/unknown-route')).status, 404);
  assert.equal((await globalThis.fetch(base + '/index.html')).status, 404);
});
