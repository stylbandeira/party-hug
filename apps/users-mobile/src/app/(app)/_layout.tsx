import { Stack } from 'expo-router';

import { colorTokens } from '@/core/theme/color-tokens';

export const unstable_settings = {
  initialRouteName: 'home',
};

export default function AuthenticatedLayout() {
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colorTokens.dark.background },
        headerShown: false,
      }}
    />
  );
}
