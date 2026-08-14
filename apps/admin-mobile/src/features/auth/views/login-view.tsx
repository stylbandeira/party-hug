import { useAuthSession } from '@/app-support/auth/auth-session-context';
import { HomeView } from '@/features/home/views/home-view';

export function LoginView() {
  const { signIn } = useAuthSession();

  return <HomeView onAuthenticated={signIn} />;
}
