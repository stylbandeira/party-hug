import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Radius, Spacing } from '@/constants/theme';

type AuthMode = 'login' | 'signup';

const AUTH_OPTIONS = [
  { label: 'Entrar', value: 'login' },
  { label: 'Criar conta', value: 'signup' },
] as const;

export function AuthForm() {
  const [mode, setMode] = useState<AuthMode>('login');
  const isSignup = mode === 'signup';

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <SegmentedControl options={AUTH_OPTIONS} value={mode} onChange={setMode} />

      <View style={styles.heading}>
        <ThemedText type="subtitle">
          {isSignup ? 'Crie sua conta' : 'Boas-vindas!'}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {isSignup
            ? 'Cadastre-se para começar a organizar seus eventos.'
            : 'Entre para continuar aproveitando seus eventos.'}
        </ThemedText>
      </View>

      <View style={styles.fields}>
        {isSignup && (
          <FormField label="Nome" autoCapitalize="words" placeholder="Seu nome" />
        )}

        <FormField
          label="E-mail"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="voce@exemplo.com"
        />

        <FormField
          label="Senha"
          autoCapitalize="none"
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          placeholder="Sua senha"
          secureTextEntry
        />
      </View>

      {!isSignup && (
        <Pressable accessibilityRole="button" style={styles.forgotPassword}>
          <ThemedText type="linkPrimary">Esqueci minha senha</ThemedText>
        </Pressable>
      )}

      <Button label={isSignup ? 'Cadastrar' : 'Entrar'} />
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
});
