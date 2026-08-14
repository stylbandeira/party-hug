import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { AppCard } from '@/components/ui/app-card';
import { AppInput } from '@/components/ui/app-input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ThemedText } from '@/components/ui/themed-text';
import { theme as tokens } from '@/core/theme/theme';
import { showUnavailableFeature } from '@/core/presentation/show-unavailable-feature';
import type { AuthSession } from '@/features/auth/models/auth';
import { AUTH_OPTIONS, useAuthViewModel } from '@/features/auth/view-models/use-auth-view-model';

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

      <SegmentedControl
        onChange={viewModel.setMode}
        options={AUTH_OPTIONS}
        value={viewModel.mode}
      />

      <View style={styles.fields}>
        {viewModel.isSignup && (
          <AppInput
            autoComplete="name"
            label="Nome"
            onChangeText={viewModel.setName}
            placeholder="Seu nome completo"
            value={viewModel.name}
          />
        )}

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

        {viewModel.isSignup && (
          <>
            <AppInput
              autoCapitalize="none"
              autoComplete="new-password"
              label="Confirmar senha"
              onChangeText={viewModel.setPasswordConfirmation}
              placeholder="Repita sua senha"
              secureTextEntry
              value={viewModel.passwordConfirmation}
            />
            <AppInput
              autoComplete="off"
              keyboardType="numeric"
              label="CPF"
              onChangeText={viewModel.setCpf}
              placeholder="000.000.000-00"
              value={viewModel.cpf}
            />
            <AppInput
              autoComplete="tel"
              keyboardType="phone-pad"
              label="Telefone (opcional)"
              onChangeText={viewModel.setPhone}
              placeholder="(00) 00000-0000"
              value={viewModel.phone}
            />
          </>
        )}
      </View>

      {!viewModel.isSignup && (
        <AppButton accessibilityHint="Informa que a recuperação de senha ainda não está disponível" label="Esqueci minha senha" onPress={() => showUnavailableFeature('A recuperação de senha')} style={styles.forgotPassword} variant="ghost" />
      )}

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
