/** Design tokens shared by every feature and platform. */

import { Platform, type ViewStyle } from 'react-native';

import { colorTokens } from '@/core/theme/color-tokens';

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
    shadowColor: colorTokens.static.shadow,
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
  consumptionCard: {
    aspectRatio: 85.6 / 53.98,
    maxWidth: 480,
    qrCodeMax: 96,
    qrCodeMin: 72,
  },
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
  colors: colorTokens,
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
