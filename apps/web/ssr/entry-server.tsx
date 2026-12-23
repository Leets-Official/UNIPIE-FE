import { createSsrRouter } from './createSsrRouter';
import { renderPage } from './rendering/renderPage';
import type { RenderPage } from './shared/renderContract';

export { renderPage } from './rendering/renderPage';

export const render: RenderPage = (request, template) =>
  renderPage(request, template, createSsrRouter);
