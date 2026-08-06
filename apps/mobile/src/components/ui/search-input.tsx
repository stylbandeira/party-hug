import { SymbolView } from 'expo-symbols';

import { AppInput, type AppInputProps } from '@/components/ui/app-input';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type SearchInputProps = Omit<AppInputProps, 'icon'>;

export function SearchInput({ placeholder = 'Buscar', ...props }: SearchInputProps) {
  const colors = useTheme();

  return (
    <AppInput
      accessibilityRole="search"
      icon={
        <SymbolView
          name={{ android: 'search', ios: 'magnifyingglass', web: 'search' }}
          size={tokens.sizes.icon}
          tintColor={colors.muted}
        />
      }
      placeholder={placeholder}
      returnKeyType="search"
      {...props}
    />
  );
}
