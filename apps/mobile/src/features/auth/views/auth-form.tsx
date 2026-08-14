import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AppInput } from '@/components/ui/app-input';
import { ThemedText } from '@/components/ui/themed-text';
import { theme as tokens } from '@/core/theme/theme';
import { showUnavailableFeature } from '@/core/presentation/show-unavailable-feature';
import type { AuthSession } from '@/features/auth/models/auth';
import { useAuthViewModel } from '@/features/auth/view-models/use-auth-view-model';

type AuthFormProps = {
  onAuthenticated?: (session: AuthSession) => void;
};

export function AuthForm({ onAuthenticated }: AuthFormProps) {
  const viewModel = useAuthViewModel();

  async function handleSubmit() {
    const session = await viewModel.submit();
    if (session) onAuthenticated?.(session);
  }

  return (
    <AppCard style={styles.card}>
      <View style={styles.heading}>
        <ThemedText type="subtitle">
          {viewModel.copy.title}
        </ThemedText>
        <ThemedText type="small" themeColor="muted">
          {viewModel.copy.description}
        </ThemedText>
      </View>

      <View style={styles.fields}>
        <AppInput
          label="E-mail"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          onChangeText={viewModel.setEmail}
          placeholder="voce@exemplo.com"
          value={viewModel.email}
        />

        <AppInput
          label="Senha"
          autoCapitalize="none"
          autoComplete="current-password"
          onChangeText={viewModel.setPassword}
          placeholder="Sua senha"
          secureTextEntry
          value={viewModel.password}
        />

      </View>

      <AppButton accessibilityHint="Informa que a recuperação de senha ainda não está disponível" label="Esqueci minha senha" onPress={() => showUnavailableFeature('A recuperação de senha')} style={styles.forgotPassword} variant="ghost" />

      {viewModel.error && (
        <ThemedText accessibilityRole="alert" type="small" themeColor="danger">
          {viewModel.error}
        </ThemedText>
      )}

      <AppButton
        loading={viewModel.isLoading}
        label={viewModel.isSubmitting ? 'Aguarde…' : viewModel.copy.submitLabel}
        onPress={handleSubmit}
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    width: '100%',
    maxWidth: tokens.sizes.authCardMaxWidth,
    gap: tokens.spacing.md,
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
