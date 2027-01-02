import { createFileRoute } from '@tanstack/react-router';
import { HomePage } from '@/pages/home/HomePage';

export const Route = createFileRoute('/_common/')({
  staticData: { commonMenu: { label: '홈', order: 1 } },
  component: HomePage,
});
