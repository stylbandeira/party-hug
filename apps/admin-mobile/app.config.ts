import type { ExpoConfig } from 'expo/config';

import { colorTokens } from './src/core/theme/color-tokens.ts';

const config: ExpoConfig = {
  name: process.env.APP_ENV === 'production' ? 'Party Hug Vendedor' : `Party Hug Vendedor (${process.env.APP_ENV ?? 'development'})`,
  slug: 'party-hug-seller',
  version: '1.0.0', // x-release-please-version
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'party-hug-seller',
  userInterfaceStyle: 'dark',
  backgroundColor: colorTokens.dark.background,
  primaryColor: colorTokens.dark.primary,
  android: {
    package: 'com.partyhug.seller',
    adaptiveIcon: {
      backgroundColor: colorTokens.dark.background,
      backgroundImage: './assets/images/android-icon-background.png',
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  androidStatusBar: {
    backgroundColor: colorTokens.dark.background,
    barStyle: 'light-content',
    translucent: false,
  },
  experiments: {
    reactCompiler: true,
    typedRoutes: true,
  },
  ios: {
    bundleIdentifier: 'com.partyhug.seller',
    config: {
      usesNonExemptEncryption: false,
    },
    icon: './assets/expo.icon',
    userInterfaceStyle: 'dark',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: colorTokens.static.splashBackground,
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
    [
      'expo-secure-store',
      {
        configureAndroidBackup: true,
      },
    ],
    'expo-image',
    [
      'expo-camera',
      { cameraPermission: 'Permita que o Party Hug leia o QR Code do cartão.', barcodeScannerEnabled: true },
    ],
  ],
  extra: { environment: process.env.APP_ENV ?? 'development' },
  web: {
    favicon: './assets/images/favicon.png',
    output: 'static',
  },
};

export default config;
