import type { Href, ImperativeRouter } from 'expo-router';

import { ROUTES } from '@/app-support/navigation/routes';

type HomeRouter = Pick<ImperativeRouter, 'dismissTo'>;

/**
 * Returns to the authenticated root without appending another Home screen.
 * Expo Router dismisses to the existing route or replaces the current route
 * when Home is not present (for example, after opening a deep link).
 */
export function navigateToHome(router: HomeRouter) {
  router.dismissTo(ROUTES.home as Href);
}
