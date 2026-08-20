#!/usr/bin/env bash
set -Eeuo pipefail
cd /app

# The Compose environment is the source of truth for containerized Expo apps.
# Ignore stale per-app .env files (which may select mock data) so rebuilding the
# container cannot silently change the configured API data source.
export EXPO_NO_DOTENV=1

if [[ ! -f package.json ]]; then
  echo "[MOBILE] package.json não encontrado. O bootstrap não foi concluído."
  exit 1
fi

if [[ ! -x node_modules/.bin/expo ]]; then
  echo "[MOBILE] Instalando dependências ausentes..."
  npm install --no-audit --no-fund --legacy-peer-deps
fi

exec npx expo start --lan --port "${EXPO_PORT:-8081}"
