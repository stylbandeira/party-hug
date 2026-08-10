import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { colorTokens } from '@/core/theme/color-tokens';

export function SystemChrome() {
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colorTokens.dark.background);

    if (Platform.OS === 'web') {
      globalThis.document?.documentElement.style.setProperty(
        'background-color',
        colorTokens.dark.background,
      );
      globalThis.document?.body.style.setProperty('background-color', colorTokens.dark.background);
    }
  }, []);

  return <StatusBar style="light" />;
}
