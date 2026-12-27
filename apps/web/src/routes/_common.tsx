import { createFileRoute } from '@tanstack/react-router';
import { CommonLayout } from '@/layouts/CommonLayout';

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    commonMenu?: { label: string; order: number };
  }
}

// _common은 라우트 ID에만 포함되고 브라우저 주소에는 나타나지 않아요.
export const Route = createFileRoute('/_common')({
  component: CommonLayout,
});
