import { ActivityIndicator, StyleSheet, View, type ViewProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { theme as tokens, type ThemeColor } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type LoadingIndicatorProps = ViewProps & {
  color?: ThemeColor;
  label?: string;
  size?: 'small' | 'large';
};

export function LoadingIndicator({
  color = 'primary',
  label,
  size = 'small',
  style,
  ...props
}: LoadingIndicatorProps) {
  const colors = useTheme();

  return (
    <View
      accessibilityLabel={label ?? 'Carregando'}
      accessibilityRole="progressbar"
      style={[styles.container, style]}
      {...props}>
      <ActivityIndicator color={colors[color]} size={size} />
      {label && (
        <AppText color="muted" variant="caption">
          {label}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'center',
  },
});
