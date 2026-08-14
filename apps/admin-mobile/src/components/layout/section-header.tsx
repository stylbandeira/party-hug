import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';

type SectionHeaderProps = ViewProps & {
  action?: ReactNode;
  description?: string;
  title: string;
};

export function SectionHeader({ action, description, style, title, ...props }: SectionHeaderProps) {
  return (
    <View style={[styles.container, style]} {...props}>
      <View style={styles.copy}>
        <AppText variant="subtitle">{title}</AppText>
        {description && (
          <AppText color="muted" variant="caption">
            {description}
          </AppText>
        )}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: tokens.spacing.md,
    justifyContent: 'space-between',
  },
  copy: {
    flex: 1,
    gap: tokens.spacing.xs,
    minWidth: 0,
  },
});
