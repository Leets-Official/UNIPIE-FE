import { createFileRoute } from '@tanstack/react-router';
import { ExampleDetailPage } from '@/pages/example/ExampleDetailPage';

export const Route = createFileRoute('/_common/example/detail')({
  staticData: { commonMenu: { label: '예시 상세', order: 3 } },
  component: ExampleDetailPage,
});
