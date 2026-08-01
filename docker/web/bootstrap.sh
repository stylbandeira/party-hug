#!/usr/bin/env bash
set -Eeuo pipefail
P=/workspace
mkdir -p "$P"
echo "[WEB] Preparando projeto..."
if [[ ! -f "$P/package.json" ]]; then
 T=$(mktemp -d)
 npx --yes create-next-app@latest "$T/app" --typescript --tailwind --eslint --app --src-dir --turbopack --import-alias "@/*" --use-npm --yes
 cp -a "$T/app/." "$P/"; rm -rf "$T"
fi
cd "$P"
npm install
npm install @tanstack/react-query zod react-hook-form @hookform/resolvers
mkdir -p src/lib
cat > src/lib/api.ts <<'TS'
const browserApiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';
const serverApiUrl = process.env.API_INTERNAL_URL ?? browserApiUrl;
export function getApiUrl(): string { return typeof window === 'undefined' ? serverApiUrl : browserApiUrl; }
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
 const response = await fetch(`${getApiUrl()}${path}`, { ...init, headers: { Accept:'application/json','Content-Type':'application/json',...init.headers }, credentials:'include' });
 if (!response.ok) throw new Error(`API request failed: ${response.status}`);
 return response.json() as Promise<T>;
}
TS
cat > src/app/page.tsx <<'TSX'
import { apiFetch } from '@/lib/api';
type Health={service:string;status:string;timestamp:string};
export default async function Home(){ let h:Health|null=null; try{h=await apiFetch<Health>('/health',{cache:'no-store'});}catch{}
return <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center p-8"><p className="text-sm uppercase tracking-widest text-neutral-500">Plataforma para eventos</p><h1 className="mt-3 text-5xl font-bold">Party Hug</h1><p className="mt-6 text-lg text-neutral-600">Web criada automaticamente pelo Docker.</p><section className="mt-10 rounded-2xl border p-6"><h2 className="font-semibold">Conexão com a API</h2><p className="mt-2">Status: {h?.status ?? 'aguardando API'}</p></section></main>}
TSX
cat > .env.local <<'ENV'
NEXT_PUBLIC_API_URL=http://localhost:8000/api
API_INTERNAL_URL=http://nginx/api
ENV
touch .party-hug-initialized
echo "[WEB] Concluído."
