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
          <>
            <AppInput
              label="Nome"
              autoCapitalize="words"
              autoComplete="name"
              onChangeText={viewModel.setName}
              placeholder="Seu nome completo"
              value={viewModel.name}
            />
            <AppInput
              label="CPF"
              keyboardType="number-pad"
              onChangeText={viewModel.setCpf}
              placeholder="000.000.000-00"
              value={viewModel.cpf}
            />
            <AppInput
              label="Telefone (opcional)"
              autoComplete="tel"
              keyboardType="phone-pad"
              onChangeText={viewModel.setPhone}
              placeholder="(00) 00000-0000"
              value={viewModel.phone}
            />
          </>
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
          autoComplete={viewModel.isSignup ? 'new-password' : 'current-password'}
          onChangeText={viewModel.setPassword}
          placeholder="Sua senha"
          secureTextEntry
          value={viewModel.password}
        />

        {viewModel.isSignup && (
          <AppInput
            label="Confirmar senha"
            autoCapitalize="none"
            autoComplete="new-password"
            onChangeText={viewModel.setPasswordConfirmation}
            placeholder="Digite a senha novamente"
            secureTextEntry
            value={viewModel.passwordConfirmation}
          />
        )}
      </View>

      {!viewModel.isSignup && (
        <AppButton
          accessibilityHint="Informa que a recuperação de senha ainda não está disponível"
          label="Esqueci minha senha"
          onPress={() => showUnavailableFeature('A recuperação de senha')}
          style={styles.forgotPassword}
          variant="ghost"
        />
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
