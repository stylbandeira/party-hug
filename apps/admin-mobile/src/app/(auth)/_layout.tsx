import { Stack } from 'expo-router';

import { colorTokens } from '@/core/theme/color-tokens';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colorTokens.dark.background },
        headerShown: false,
      }}
    />
  );
}
