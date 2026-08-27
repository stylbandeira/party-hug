import { SymbolView } from 'expo-symbols';
import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { AppIconButton } from '@/components/ui/app-icon-button';
import { AppText } from '@/components/ui/app-text';
import { Divider } from '@/components/ui/divider';
import { BackButton } from '@/components/navigation/back-button';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type AppHeaderProps = ViewProps & {
  action?: ReactNode;
  navigationLevel?: 'detail' | 'main';
  onMenuPress: () => void;
  subtitle?: string;
  title: string;
};

export function AppHeader({
  action,
  navigationLevel = 'main',
  onMenuPress,
  style,
  subtitle,
  title,
  ...props
}: AppHeaderProps) {
  const colors = useTheme();

  return (
    <View style={[styles.wrapper, style]} {...props}>
      <View style={styles.header}>
        <AppIconButton
          accessibilityLabel="Abrir menu"
          icon={
            <SymbolView
              name={{ android: 'menu', ios: 'line.3.horizontal', web: 'menu' }}
              size={tokens.sizes.iconButton}
              tintColor={colors.icon}
            />
          }
          onPress={onMenuPress}
        />
        <Image contentFit="contain" source={require('@/assets/logos/party-hug-icon-transparent.png')} style={styles.logo} />
        <View style={styles.copy}>
          <AppText variant="captionStrong">{title}</AppText>
          {subtitle && (
            <AppText color="muted" numberOfLines={1} variant="caption">
              {subtitle}
            </AppText>
          )}
        </View>
        {action ?? (navigationLevel === 'detail' ? <BackButton /> : undefined)}
      </View>
      <Divider />
    </View>
  );
}

const styles = StyleSheet.create({
  copy: {
    flex: 1,
    minWidth: 0,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    minHeight: tokens.sizes.headerHeight,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },
  logo: { height: 42, width: 42 },
  wrapper: {
    backgroundColor: tokens.colors.static.headerBackground,
    borderBottomColor: tokens.colors.static.borderAccent,
    borderBottomWidth: 1,
    width: '100%',
  },
});
