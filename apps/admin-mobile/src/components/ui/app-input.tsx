import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

export type AppInputProps = TextInputProps & {
  error?: string;
  icon?: ReactNode;
  label?: string;
  trailingIcon?: ReactNode;
};

export function AppInput({ error, icon, label, style, trailingIcon, ...inputProps }: AppInputProps) {
  const colors = useTheme();

  return (
    <View style={styles.field}>
      {label && (
        <AppText nativeID={`${inputProps.nativeID ?? label}-label`} variant="captionStrong">
          {label}
        </AppText>
      )}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.inputBackground,
            borderColor: error ? colors.error : colors.inputBorder,
          },
        ]}>
        {icon}
        <TextInput
          accessibilityLabel={inputProps.accessibilityLabel ?? label}
          accessibilityState={{ disabled: inputProps.editable === false }}
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, { color: colors.text }, style]}
          {...inputProps}
        />
        {trailingIcon}
      </View>
      {error && (
        <AppText accessibilityRole="alert" color="danger" variant="caption">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: tokens.spacing.sm,
    minWidth: 0,
    width: '100%',
  },
  input: {
    ...tokens.typography.body,
    flex: 1,
    minWidth: 0,
    minHeight: tokens.sizes.controlHeight,
    paddingVertical: tokens.spacing.sm,
  },
  inputContainer: {
    alignItems: 'center',
    borderRadius: tokens.borderRadius.md,
    borderWidth: tokens.sizes.borderWidth,
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    minWidth: 0,
    paddingHorizontal: tokens.spacing.md,
  },
});
