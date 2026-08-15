import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';

type ErrorStateProps = ViewProps & {
  actionLabel?: string;
  description?: string;
  icon?: ReactNode;
  onAction?: () => void;
  title?: string;
};

export function ErrorState({
  actionLabel = 'Tentar novamente',
  description = 'Não foi possível carregar o conteúdo.',
  icon,
  onAction,
  style,
  title = 'Algo deu errado',
  ...props
}: ErrorStateProps) {
  return (
    <View accessibilityRole="alert" style={[styles.container, style]} {...props}>
      {icon}
      <AppText color="danger" variant="captionStrong">
        {title}
      </AppText>
      <AppText color="muted" style={styles.text} variant="caption">
        {description}
      </AppText>
      {onAction && (
        <AppButton label={actionLabel} onPress={onAction} style={styles.action} variant="secondary" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  action: {
    alignSelf: 'stretch',
    marginTop: tokens.spacing.sm,
  },
  container: {
    alignItems: 'center',
    gap: tokens.spacing.sm,
    justifyContent: 'center',
    padding: tokens.spacing.lg,
  },
  text: {
    textAlign: 'center',
  },
});
