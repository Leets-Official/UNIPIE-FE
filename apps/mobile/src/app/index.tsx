import { useLocalSearchParams, useRouter } from 'expo-router';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { createHomeHref, homeRouteParams } from '@/navigation/homeRoute';

export default function IndexRoute() {
  // 직접 진입한 딥링크의 값이 유효하지 않으면 초기 화면 상태를 사용해요.
  const { confirmed } = homeRouteParams.catch({}).parse(useLocalSearchParams());
  const router = useRouter();

  return (
    <HomeScreen
      confirmed={confirmed === 'true'}
      onConfirm={() => router.replace(createHomeHref({ confirmed: 'true' }))}
    />
  );
}
