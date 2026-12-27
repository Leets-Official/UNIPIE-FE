import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { HomePage } from '@/pages/home/HomePage';

// 잘못된 URL 검색 파라미터가 들어와도 초기 화면을 표시할 수 있게 해요.
const searchSchema = z.object({ confirmed: z.boolean().optional() }).catch({});

export const Route = createFileRoute('/_common/')({
  staticData: { commonMenu: { label: '홈', order: 1 } },
  validateSearch: searchSchema,
  component: HomeRoute,
});

function HomeRoute() {
  const { confirmed } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <HomePage
      confirmed={confirmed === true}
      onConfirm={() => void navigate({ search: { confirmed: true }, replace: true })}
    />
  );
}
