import { useMemo, useState } from 'react';

import { dependencies } from '@/app-support/config/dependencies';
import { resolveViewState } from '@/core/presentation/view-state';
import type { AuthMode, AuthSession } from '@/features/auth/models/auth';
import type { AuthService } from '@/features/auth/services/auth-service';
import { ApiClientError } from '@/core/http/api-client';

const COPY = {
  login: {
    title: 'Olá!',
    description: 'Entre para acessar seus cartões e consumos.',
    submitLabel: 'Entrar',
  },
  signup: {
    title: 'Crie sua conta',
    description: 'Cadastre-se para acompanhar seus cartões e consumos.',
    submitLabel: 'Cadastrar',
  },
} as const;

export const AUTH_OPTIONS = [
  { label: 'Entrar', value: 'login' },
  { label: 'Criar conta', value: 'signup' },
] as const;

export function getAuthenticationErrorMessage(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return 'Não foi possível autenticar. Confira os dados e tente novamente.';
  }

  if (error.status === 401) return 'E-mail ou senha inválidos.';
  if (error.status === 422) {
    const validationMessages = Object.values(error.errors ?? {}).flat();
    const emailMessage = validationMessages.find((message) => /email|e-mail/i.test(message));

    if (emailMessage && /taken|already|cadastrad|unique|exists/i.test(emailMessage)) {
      return 'E-mail já cadastrado.';
    }

    if (validationMessages.length > 0) return validationMessages.join('\n');
    return error.message;
  }
  if (error.code === 'timeout') {
    return 'A API não respondeu. Confirme se o aparelho e o servidor estão na mesma rede.';
  }
  if (error.code === 'network') {
    return 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';
  }

  return error.message || 'Não foi possível entrar agora. Tente novamente em instantes.';
}

export function useAuthViewModel(service: AuthService = dependencies.authService) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const copy = useMemo(() => COPY[mode], [mode]);

  async function submit() {
    setError(undefined);
    setIsSubmitting(true);

    try {
      let session: AuthSession;

      if (mode === 'signup') {
        session = await service.register({
          name: name.trim(),
          email: email.trim(),
          password,
          passwordConfirmation,
          cpf: cpf.trim(),
          phone: phone.trim() || undefined,
        });
      } else {
        session = await service.login({ email: email.trim(), password });
      }
      return session;
    } catch (submitError) {
      setError(getAuthenticationErrorMessage(submitError));
      return undefined;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    copy,
    cpf,
    email,
    error,
    isLoading: isSubmitting,
    isSignup: mode === 'signup',
    isSubmitting,
    mode,
    name,
    password,
    passwordConfirmation,
    phone,
    setCpf,
    setEmail,
    setMode,
    setName,
    setPassword,
    setPasswordConfirmation,
    setPhone,
    submit,
    state: resolveViewState({
      hasError: error !== undefined,
      isEmpty: false,
      isLoading: isSubmitting,
    }),
  };
}
