#!/usr/bin/env bash
set -Eeuo pipefail
P=/workspace
mkdir -p "$P"
echo "[WEB] Preparando projeto..."
PROJECT_CREATED=false

if [[ ! -f "$P/package.json" ]]; then
  T=$(mktemp -d)
  npx --yes create-next-app@latest "$T/app" --typescript --tailwind --eslint --app --src-dir --turbopack --import-alias "@/*" --use-npm --yes
  cp -a "$T/app/." "$P/"
  rm -rf "$T"
  PROJECT_CREATED=true
fi

cd "$P"
npm install --no-audit --no-fund

if [[ "$PROJECT_CREATED" == true ]]; then
  npm install @tanstack/react-query zod react-hook-form @hookform/resolvers --no-audit --no-fund
fi

touch .party-hug-initialized
echo "[WEB] Concluído."
