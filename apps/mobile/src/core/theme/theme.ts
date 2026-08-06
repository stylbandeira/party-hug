/** Design tokens shared by every feature and platform. */

import { Platform, type ViewStyle } from 'react-native';

const fontFamilies = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

const typography = {
  body: {
    fontFamily: fontFamilies.sans,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
  },
  caption: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  captionStrong: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  code: {
    fontFamily: fontFamilies.mono,
    fontSize: 12,
    fontWeight: Platform.select({ android: '700' as const, default: '500' as const }),
    lineHeight: 18,
  },
  link: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 30,
  },
  subtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 32,
    fontWeight: '600',
    lineHeight: 44,
  },
  title: {
    fontFamily: fontFamilies.sans,
    fontSize: 48,
    fontWeight: '600',
    lineHeight: 52,
  },
} as const;

const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 64,
} as const;

const borderRadius = {
  sm: 8,
  md: 12,
  lg: 24,
  xl: 40,
  pill: 999,
} as const;

const shadows = {
  none: {} satisfies ViewStyle,
  card: {
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  } satisfies ViewStyle,
} as const;

const sizes = {
  avatar: {
    sm: 32,
    md: 40,
    lg: 56,
  },
  authCardMaxWidth: 480,
  bottomTabInset: Platform.select({ ios: 50, android: 80 }) ?? 0,
  borderWidth: 1,
  controlHeight: 50,
  contentMaxWidth: 800,
  consumptionCardMinHeight: 200,
  divider: 1,
  icon: 20,
  iconButton: 24,
  iconButtonContainer: {
    sm: 32,
    md: 40,
    lg: 48,
  },
  headerHeight: 56,
  iconSmall: 14,
  qrCode: 104,
  loadingStateMinHeight: 240,
  sideMenuMaxWidth: 320,
  logo: {
    badgeWidth: 123,
    glow: 201,
    icon: 128,
    iconGlyphHeight: 71,
    iconGlyphWidth: 76,
    partyIcon: 88,
    partyWordmarkHeight: 56,
    partyWordmarkWidth: 192,
    splashOffsetTop: 202,
  },
} as const;

export const theme = {
  borderRadius,
  breakpoints: {
    compact: 360,
    mobileMax: 430,
    mobileMin: 320,
  },
  colors: {
    light: {
      background: '#FFFFFF',
      danger: '#DC2626',
      inputBackground: '#F8F8FA',
      inputBorder: '#D8D9DF',
      link: '#3C87F7',
      muted: '#60646C',
      onDanger: '#FFFFFF',
      onPrimary: '#FFFFFF',
      onSuccess: '#FFFFFF',
      onWarning: '#000000',
      primary: '#7C3AED',
      success: '#16803A',
      surface: '#F0F0F3',
      surfaceSelected: '#E0E1E6',
      text: '#000000',
      warning: '#F59E0B',
    },
    dark: {
      background: '#000000',
      danger: '#F87171',
      inputBackground: '#18191B',
      inputBorder: '#3B3D42',
      link: '#78A9FF',
      muted: '#B0B4BA',
      onDanger: '#000000',
      onPrimary: '#FFFFFF',
      onSuccess: '#000000',
      onWarning: '#000000',
      primary: '#9B6AF3',
      success: '#4ADE80',
      surface: '#212225',
      surfaceSelected: '#2E3135',
      text: '#FFFFFF',
      warning: '#FBBF24',
    },
    static: {
      brandGradient: 'linear-gradient(180deg, #3C9FFE, #0274DF)',
      splashBackground: '#208AEF',
      overlay: '#00000066',
      qrBackground: '#FFFFFF',
      qrForeground: '#000000',
      transparent: 'transparent',
    },
  },
  opacity: {
    disabled: 0.5,
    pressed: 0.8,
  },
  shadows,
  sizes,
  spacing,
  typography,
} as const;

export type ThemeColor = keyof (typeof theme.colors)['light'] & keyof (typeof theme.colors)['dark'];
