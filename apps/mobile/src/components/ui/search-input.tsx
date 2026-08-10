import { SymbolView } from 'expo-symbols';

import { AppIconButton } from '@/components/ui/app-icon-button';
import { AppInput, type AppInputProps } from '@/components/ui/app-input';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type SearchInputProps = Omit<AppInputProps, 'icon' | 'trailingIcon'> & {
  onClear?: () => void;
};

export function SearchInput({ onClear, placeholder = 'Buscar', value, ...props }: SearchInputProps) {
  const colors = useTheme();
  const hasValue = typeof value === 'string' && value.length > 0;

  return (
    <AppInput
      accessibilityRole="search"
      icon={
        <SymbolView
          name={{ android: 'search', ios: 'magnifyingglass', web: 'search' }}
          size={tokens.sizes.icon}
          tintColor={colors.iconMuted}
        />
      }
      placeholder={placeholder}
      returnKeyType="search"
      trailingIcon={
        hasValue && onClear ? (
          <AppIconButton
            accessibilityLabel="Limpar pesquisa"
            icon={
              <SymbolView
                name={{ android: 'close', ios: 'xmark.circle.fill', web: 'close' }}
                size={tokens.sizes.icon}
                tintColor={colors.iconMuted}
              />
            }
            onPress={onClear}
            size="sm"
          />
        ) : undefined
      }
      value={value}
      {...props}
    />
  );
}
