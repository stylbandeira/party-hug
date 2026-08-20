import { Stack } from 'expo-router';
import { colorTokens } from '@/core/theme/color-tokens';
export default function SellerLayout() { return <Stack screenOptions={{ contentStyle: { backgroundColor: colorTokens.dark.background }, headerShown: false }}><Stack.Screen name="checkout" options={{ gestureEnabled: false }} /></Stack>; }
