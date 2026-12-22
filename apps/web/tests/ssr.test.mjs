import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import process from 'node:process';
import { test } from 'node:test';
import { URL } from 'node:url';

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
  const { status, html } = await renderUrl('/');
  assert.equal(status, 200);
  assert.match(html, /<h1>Unipie<\/h1>/);
  assert.match(html, /웹 개발 환경이 준비됐어요\./);
  assert.match(html, /class="eli-button"/);
  assert.match(html, /<style data-emotion="unipie /);
  assert.match(html, /<link rel="stylesheet"[^>]+href="\/assets\//);
  assert.match(html, /\$_TSR\.router=/);
  assert.doesNotMatch(html, /<!--ssr-outlet-->|<!--emotion-styles-->/);
});

test('동시에 렌더링한 요청마다 검색 파라미터의 결과가 분리돼요', async () => {
  const [confirmed, initial, invalid] = await Promise.all([
    renderUrl('/?confirmed=true'),
    renderUrl('/'),
    renderUrl('/?confirmed=invalid'),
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
  const invalid = await renderUrl('/?confirmed=%3C%2Fscript%3E%3Cscript%3Ealert(1)%3C%2Fscript%3E');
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

test('로더와 컴포넌트 오류는 안전한 공통 500 화면으로 응답하고 서버에 기록해요', async (t) => {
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
        throw { detail };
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
    assert.ok(loggedDetails.some((value) => value?.message === detail || value?.detail === detail));
  }
});
