import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { navigateToHome } from '@/app-support/navigation/navigation-actions';
import { AppIconButton } from '@/components/ui/app-icon-button';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

export function BackButton() {
  const router = useRouter();
  const colors = useTheme();

  function handlePress() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    navigateToHome(router);
  }

  return (
    <AppIconButton
      accessibilityHint="Retorna para a tela anterior ou para o Início"
      accessibilityLabel="Voltar"
      icon={
        <SymbolView
          name={{ android: 'arrow_back', ios: 'chevron.left', web: 'arrow_back' }}
          size={tokens.sizes.iconButton}
          tintColor={colors.icon}
        />
      }
      onPress={handlePress}
    />
  );
}
