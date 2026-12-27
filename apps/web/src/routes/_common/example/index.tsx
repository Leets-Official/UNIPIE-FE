import { createFileRoute } from '@tanstack/react-router';
import { ExamplePage } from '@/pages/example/ExamplePage';

export const Route = createFileRoute('/_common/example/')({
  staticData: { commonMenu: { label: '예시', order: 2 } },
  component: ExamplePage,
});
