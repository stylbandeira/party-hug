import { StyleSheet, Text, type TextProps } from 'react-native';

import { theme as tokens, type ThemeColor } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      style={[
        styles.base,
        { color: theme[themeColor ?? (type === 'linkPrimary' ? 'link' : 'text')] },
        type === 'default' && styles.default,
        type === 'title' && styles.title,
        type === 'small' && styles.small,
        type === 'smallBold' && styles.smallBold,
        type === 'subtitle' && styles.subtitle,
        type === 'link' && styles.link,
        type === 'linkPrimary' && styles.linkPrimary,
        type === 'code' && styles.code,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    flexShrink: 1,
  },
  code: tokens.typography.code,
  default: tokens.typography.body,
  link: tokens.typography.link,
  linkPrimary: tokens.typography.link,
  small: tokens.typography.caption,
  smallBold: tokens.typography.captionStrong,
  subtitle: tokens.typography.subtitle,
  title: tokens.typography.title,
});
