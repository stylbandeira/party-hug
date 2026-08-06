import { useMemo, useState } from 'react';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { AuthMode, AuthSession } from '@/features/auth/models/auth';
import type { AuthService } from '@/features/auth/services/auth-service';

const COPY = {
  login: {
    title: 'Boas-vindas!',
    description: 'Entre para continuar aproveitando seus eventos.',
    submitLabel: 'Entrar',
  },
  signup: {
    title: 'Crie sua conta',
    description: 'Cadastre-se para começar a organizar seus eventos.',
    submitLabel: 'Cadastrar',
  },
} as const;

export const AUTH_OPTIONS = [
  { label: 'Entrar', value: 'login' },
  { label: 'Criar conta', value: 'signup' },
] as const;

export function useAuthViewModel(service: AuthService = dependencies.authService) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const copy = useMemo(() => COPY[mode], [mode]);

  async function submit() {
    setError(undefined);
    setIsSubmitting(true);

    try {
      let session: AuthSession;

      if (mode === 'signup') {
        session = await service.register({ name: name.trim(), email: email.trim(), password });
      } else {
        session = await service.login({ email: email.trim(), password });
      }
      return session;
    } catch {
      setError('Não foi possível autenticar. Confira os dados e tente novamente.');
      return undefined;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    copy,
    email,
    error,
    isLoading: isSubmitting,
    isSignup: mode === 'signup',
    isSubmitting,
    mode,
    name,
    password,
    setEmail,
    setMode,
    setName,
    setPassword,
    submit,
    state: resolveViewState({
      hasError: error !== undefined,
      isEmpty: false,
      isLoading: isSubmitting,
    }),
  };
}
