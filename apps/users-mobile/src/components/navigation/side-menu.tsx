import { usePathname, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { useAuthSession } from '@/app-support/auth/auth-session-context';
import { navigateToHome } from '@/app-support/navigation/navigation-actions';
import { ROUTES } from '@/app-support/navigation/routes';
import { SafeAreaContainer } from '@/components/layout/safe-area-container';
import { isMenuItemSelected } from '@/components/navigation/menu-selection';
import { AppIconButton } from '@/components/ui/app-icon-button';
import { AppText } from '@/components/ui/app-text';
import { Divider } from '@/components/ui/divider';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type SideMenuProps = {
  onClose: () => void;
  visible: boolean;
};

const items: Array<{ href: string; label: string }> = [
  { href: String(ROUTES.home), label: 'Início' },
  { href: String(ROUTES.profile), label: 'Perfil' },
  { href: String(ROUTES.history), label: 'Histórico' },
  { href: String(ROUTES.tickets), label: 'Ingressos' },
];

export function SideMenu({ onClose, visible }: SideMenuProps) {
  const colors = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuthSession();

  function navigateTo(href: string) {
    onClose();

    if (href === ROUTES.home) {
      navigateToHome(router);
      return;
    }

    router.navigate(href as never);
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}>
      <View accessibilityViewIsModal style={styles.modal}>
        <Pressable accessibilityLabel="Fechar menu" onPress={onClose} style={styles.backdrop} />
        <SafeAreaContainer style={[styles.menu, { backgroundColor: colors.surface }]}>
          <View style={styles.header}>
            <AppText variant="captionStrong">Menu</AppText>
            <AppIconButton
              accessibilityLabel="Fechar menu"
              icon={
                <SymbolView
                  name={{ android: 'close', ios: 'xmark', web: 'close' }}
                  size={tokens.sizes.iconButton}
                  tintColor={colors.icon}
                />
              }
              onPress={onClose}
            />
          </View>
          <Divider />
          <View accessibilityRole="menu" style={styles.items}>
            {items.map((item) => {
              const selected = isMenuItemSelected(pathname, item.href);

              return (
                <Pressable
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected }}
                  key={item.href}
                  onPress={() => navigateTo(item.href)}
                  style={({ pressed }) => [
                    styles.item,
                    selected && { backgroundColor: colors.surfaceSelected },
                    pressed && styles.pressed,
                  ]}>
                  <AppText color={selected ? 'primary' : 'text'} variant="captionStrong">
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="menuitem"
              onPress={() => {
                onClose();
                void signOut();
              }}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
              <AppText color="danger" variant="captionStrong">
                Sair
              </AppText>
            </Pressable>
          </View>
        </SafeAreaContainer>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: tokens.colors.static.overlay,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: tokens.sizes.headerHeight,
    paddingHorizontal: tokens.spacing.md,
  },
  item: {
    borderRadius: tokens.borderRadius.md,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.md,
  },
  items: {
    gap: tokens.spacing.xs,
    padding: tokens.spacing.md,
  },
  menu: {
    marginRight: 'auto',
    maxWidth: tokens.sizes.sideMenuMaxWidth,
    width: '85%',
  },
  modal: {
    flex: 1,
  },
  pressed: {
    opacity: tokens.opacity.pressed,
  },
});
