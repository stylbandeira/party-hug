/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { theme } from '@/core/theme/theme';
import { useColorScheme } from '@/core/theme/use-color-scheme';

export function useTheme() {
  const scheme = useColorScheme();

  return theme.colors[scheme === 'unspecified' ? 'light' : scheme];
}
