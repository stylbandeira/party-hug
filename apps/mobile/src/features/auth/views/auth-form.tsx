import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { Radius, Spacing } from '@/core/theme/theme';
import { AUTH_OPTIONS, useAuthViewModel } from '@/features/auth/view-models/use-auth-view-model';

export function AuthForm() {
  const viewModel = useAuthViewModel();

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <SegmentedControl
        options={AUTH_OPTIONS}
        value={viewModel.mode}
        onChange={viewModel.setMode}
      />

      <View style={styles.heading}>
        <ThemedText type="subtitle">
          {viewModel.copy.title}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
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
        <ThemedText accessibilityRole="alert" type="small" style={styles.error}>
          {viewModel.error}
        </ThemedText>
      )}

      <Button
        disabled={viewModel.isSubmitting}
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
    maxWidth: 480,
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Radius.large,
  },
  heading: {
    gap: Spacing.one,
  },
  fields: {
    gap: Spacing.three,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
  },
  error: {
    color: '#DC2626',
  },
});
