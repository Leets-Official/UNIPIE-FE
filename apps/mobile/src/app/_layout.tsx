import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { appFontFamily } from '@/shared/ui/AppText';

const queryClient = new QueryClient();
const fonts = {
  [appFontFamily]: require('pretendard/dist/public/variable/PretendardVariable.ttf') as number,
};

export default function RootLayout() {
  const [loaded, error] = useFonts(fonts);

  // 첫 화면의 글꼴이 바뀌지 않도록 기다리고, 로딩 실패 시에는 시스템 글꼴로 진행해요.
  if (!loaded && !error) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerTitleStyle: { fontFamily: appFontFamily } }} />
    </QueryClientProvider>
  );
}
