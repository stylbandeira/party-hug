import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { theme as tokens } from '@/core/theme/theme';
import { AUTH_OPTIONS, useAuthViewModel } from '@/features/auth/view-models/use-auth-view-model';

export function AuthForm() {
  const viewModel = useAuthViewModel();

  return (
    <ThemedView type="surface" style={styles.card}>
      <SegmentedControl
        options={AUTH_OPTIONS}
        value={viewModel.mode}
        onChange={viewModel.setMode}
      />

      <View style={styles.heading}>
        <ThemedText type="subtitle">
          {viewModel.copy.title}
        </ThemedText>
        <ThemedText type="small" themeColor="muted">
          {viewModel.copy.description}
        </ThemedText>
      </View>

      <View style={styles.fields}>
        {viewModel.isSignup && (
          <FormField
            label="Nome"
            autoCapitalize="words"
            onChangeText={viewModel.setName}
            placeholder="Seu nome"
            value={viewModel.name}
          />
        )}

        <FormField
          label="E-mail"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          onChangeText={viewModel.setEmail}
          placeholder="voce@exemplo.com"
          value={viewModel.email}
        />

        <FormField
          label="Senha"
          autoCapitalize="none"
          autoComplete={viewModel.isSignup ? 'new-password' : 'current-password'}
          onChangeText={viewModel.setPassword}
          placeholder="Sua senha"
          secureTextEntry
          value={viewModel.password}
        />
      </View>

      {!viewModel.isSignup && (
        <Pressable accessibilityRole="button" style={styles.forgotPassword}>
          <ThemedText type="linkPrimary">Esqueci minha senha</ThemedText>
        </Pressable>
      )}

      {viewModel.error && (
        <ThemedText accessibilityRole="alert" type="small" themeColor="danger">
          {viewModel.error}
        </ThemedText>
      )}

      <Button
        loading={viewModel.isLoading}
        label={viewModel.isSubmitting ? 'Aguarde…' : viewModel.copy.submitLabel}
        onPress={viewModel.submit}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    width: '100%',
    maxWidth: tokens.sizes.authCardMaxWidth,
    gap: tokens.spacing.md,
    padding: tokens.spacing.lg,
    borderRadius: tokens.borderRadius.lg,
  },
  heading: {
    gap: tokens.spacing.xs,
  },
  fields: {
    gap: tokens.spacing.md,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
  },
});
