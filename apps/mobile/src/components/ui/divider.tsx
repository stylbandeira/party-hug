import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/core/theme/use-theme';
import { theme as tokens } from '@/core/theme/theme';

type DividerProps = ViewProps & {
  orientation?: 'horizontal' | 'vertical';
};

export function Divider({ orientation = 'horizontal', style, ...props }: DividerProps) {
  const colors = useTheme();

  return (
    <View
      accessibilityRole="none"
      style={[
        { backgroundColor: colors.inputBorder },
        orientation === 'horizontal'
          ? { height: tokens.sizes.divider, width: '100%' }
          : { height: '100%', width: tokens.sizes.divider },
        style,
      ]}
      {...props}
    />
  );
}
