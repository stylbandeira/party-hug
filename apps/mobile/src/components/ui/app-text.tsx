import { StyleSheet, Text, type TextProps } from 'react-native';

import { theme as tokens, type ThemeColor } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

export type AppTextVariant =
  | 'body'
  | 'caption'
  | 'captionStrong'
  | 'title'
  | 'subtitle'
  | 'link'
  | 'code';

export type AppTextProps = TextProps & {
  color?: ThemeColor;
  variant?: AppTextVariant;
};

export function AppText({ color, style, variant = 'body', ...props }: AppTextProps) {
  const colors = useTheme();

  return (
    <Text
      style={[
        styles.base,
        styles[variant],
        { color: colors[color ?? (variant === 'link' ? 'link' : 'text')] },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    flexShrink: 1,
  },
  body: tokens.typography.body,
  caption: tokens.typography.caption,
  captionStrong: tokens.typography.captionStrong,
  code: tokens.typography.code,
  link: tokens.typography.link,
  subtitle: tokens.typography.subtitle,
  title: tokens.typography.title,
});
