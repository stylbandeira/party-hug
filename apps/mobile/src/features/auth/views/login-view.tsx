import { useRouter } from 'expo-router';

import { ROUTES } from '@/app-support/navigation/routes';
import { HomeView } from '@/features/home/views/home-view';

export function LoginView() {
  const router = useRouter();

  return <HomeView onAuthenticated={() => router.replace(ROUTES.home)} />;
}
