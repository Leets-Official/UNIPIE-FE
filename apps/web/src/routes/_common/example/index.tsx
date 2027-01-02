import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ExamplePage } from '@/pages/example/ExamplePage';

// 잘못된 URL 검색 파라미터가 들어와도 초기 화면을 표시할 수 있게 해요.
const searchSchema = z.object({ confirmed: z.boolean().optional() }).catch({});

export const Route = createFileRoute('/_common/example/')({
  staticData: { commonMenu: { label: '예시', order: 2 } },
  validateSearch: searchSchema,
  component: ExampleRoute,
});

function ExampleRoute() {
  const { confirmed } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <ExamplePage
      confirmed={confirmed === true}
      onConfirm={() => void navigate({ search: { confirmed: true }, replace: true })}
    />
  );
}
