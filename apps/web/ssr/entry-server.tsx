import { createSsrRouter } from './createSsrRouter';
import { renderPage } from './rendering/renderPage';

export { renderPage } from './rendering/renderPage';

export function render(request: Request, template: string) {
  return renderPage(request, template, createSsrRouter);
}
