import { Redirect } from 'expo-router';

import { ROUTES } from '@/app-support/navigation/routes';

export default function IndexRoute() {
  return <Redirect href={ROUTES.login} />;
}
