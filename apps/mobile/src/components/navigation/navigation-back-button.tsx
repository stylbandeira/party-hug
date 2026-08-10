import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { AppIconButton } from '@/components/ui/app-icon-button';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

export function NavigationBackButton() {
  const router = useRouter();
  const colors = useTheme();

  return (
    <AppIconButton
      accessibilityHint="Retorna para a tela anterior"
      accessibilityLabel="Voltar"
      icon={
        <SymbolView
          name={{ android: 'arrow_back', ios: 'chevron.left', web: 'arrow_back' }}
          size={tokens.sizes.iconButton}
          tintColor={colors.icon}
        />
      }
      onPress={() => router.back()}
    />
  );
}
