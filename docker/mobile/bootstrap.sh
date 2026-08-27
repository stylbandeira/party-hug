#!/usr/bin/env bash
set -Eeuo pipefail

P=/workspace
mkdir -p "$P"

retry() {
  local attempts=0
  local max_attempts=3
  until "$@"; do
    attempts=$((attempts + 1))
    if [[ "$attempts" -ge "$max_attempts" ]]; then
      echo "[MOBILE] O comando falhou após ${max_attempts} tentativas: $*"
      return 1
    fi
    echo "[MOBILE] Tentativa ${attempts} falhou; repetindo..."
    sleep 5
  done
}

echo "[MOBILE] Preparando projeto..."

if [[ ! -f "$P/package.json" ]]; then
  T="$(mktemp -d)"
  echo "[MOBILE] Criando Expo SDK 57..."

  retry npx --yes create-expo-app@latest "$T/app" \
    --template default@sdk-57 \
    --yes

  cp -a "$T/app/." "$P/"
  rm -rf "$T"
fi

cd "$P"

echo "[MOBILE] Instalando dependências do projeto..."
retry npm install --no-audit --no-fund --legacy-peer-deps

echo "[MOBILE] Instalando bibliotecas da aplicação..."
retry npm install \
  @tanstack/react-query \
  zustand \
  zod \
  react-hook-form \
  @hookform/resolvers \
  --no-audit \
  --no-fund \
  --legacy-peer-deps

echo "[MOBILE] Instalando módulos compatíveis com o Expo..."
retry npx expo install \
  expo-secure-store \
  expo-notifications \
  expo-camera \
  expo-linking \
  --npm

mkdir -p lib providers app

cat > lib/api.ts <<'TS'
const apiUrl =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000/api';

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
TS

cat > providers/query-provider.tsx <<'TSX'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PropsWithChildren, useState } from 'react';

export function QueryProvider({ children }: PropsWithChildren) {
  const [client] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={client}>
      {children}
    </QueryClientProvider>
  );
}
TSX

cat > app/_layout.tsx <<'TSX'
import { Stack } from 'expo-router';

import { QueryProvider } from '../providers/query-provider';

export default function RootLayout() {
  return (
    <QueryProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </QueryProvider>
  );
}
TSX

cat > app/index.tsx <<'TSX'
import { useQuery } from '@tanstack/react-query';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { apiFetch } from '../lib/api';

type Health = {
  service: string;
  status: string;
  timestamp: string;
};

export default function Home() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch<Health>('/health'),
  });

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>PLATAFORMA PARA EVENTOS</Text>
      <Text style={styles.title}>Party Hug</Text>
      <Text style={styles.description}>
        App criado automaticamente pelo Docker.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Conexão com a API</Text>
        {health.isPending && <ActivityIndicator />}
        {health.isError && <Text>API indisponível.</Text>}
        {health.data && <Text>Status: {health.data.status}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 28,
    backgroundColor: '#090817',
  },
  eyebrow: {
    fontSize: 12,
    letterSpacing: 2,
    color: '#A477FF',
  },
  title: {
    marginTop: 12,
    fontSize: 48,
    fontWeight: '700',
  },
  description: {
    marginTop: 16,
    fontSize: 17,
    color: '#C4BDD6',
  },
  card: {
    marginTop: 40,
    padding: 24,
    borderWidth: 1,
    borderColor: '#6D42B5',
    borderRadius: 28,
    backgroundColor: '#17152E',
    shadowColor: '#ED2BA6',
    shadowOpacity: 0.25,
    shadowRadius: 24,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
});
TSX

cat > .env <<'ENV'
APP_ENV=development
EXPO_PUBLIC_ENABLE_MOCK_DATA=false
EXPO_PUBLIC_DATA_SOURCE=api
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api
ENV

touch .party-hug-initialized
echo "[MOBILE] Concluído."
