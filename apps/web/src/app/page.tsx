import { apiFetch } from '@/lib/api';
type Health={data:{service:string;status:string;timestamp:string}};
export default async function Home(){ let h:Health|null=null; try{h=await apiFetch<Health>('/health',{cache:'no-store'});}catch{}
return <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center p-8"><p className="text-sm uppercase tracking-widest text-neutral-500">Plataforma para eventos</p><h1 className="mt-3 text-5xl font-bold">Party Hug</h1><p className="mt-6 text-lg text-neutral-600">Web criada automaticamente pelo Docker.</p><section className="mt-10 rounded-2xl border p-6"><h2 className="font-semibold">Conexão com a API</h2><p className="mt-2">Status: {h?.data.status ?? 'aguardando API'}</p></section></main>}
