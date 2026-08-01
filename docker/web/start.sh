#!/usr/bin/env bash
set -Eeuo pipefail
cd /app

if [[ ! -f package.json ]]; then
  echo "[WEB] package.json não encontrado. O bootstrap não foi concluído."
  exit 1
fi

if [[ ! -x node_modules/.bin/next ]]; then
  echo "[WEB] Instalando dependências ausentes..."
  npm install --no-audit --no-fund
fi

exec npm run dev -- --hostname 0.0.0.0
