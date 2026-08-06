import { Stack } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'home',
};

export default function AuthenticatedLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
