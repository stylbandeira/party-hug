<<<<<<< HEAD
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
    return (
        <main className="login-shell">
            <section className="login-intro" aria-labelledby="welcome-title">
                <div className="login-intro__glow" aria-hidden="true" />
                <BrandLogo />

                <div className="login-intro__content">
                    <p className="eyebrow">Eventos que aproximam</p>
                    <h1 id="welcome-title">Sua festa começa por aqui.</h1>
                    <p>
                        Gestão simples para quem organiza e uma experiência inesquecível
                        para quem participa.
                    </p>
                </div>

                <p className="login-intro__footer">Party Hug · Viva o momento</p>
            </section>

            <section className="login-panel" aria-labelledby="login-title">
                <div className="login-panel__content">
                    <div className="login-panel__mobile-brand">
                        <BrandLogo compact />
                    </div>

                    <div className="login-heading">
                        <p className="eyebrow">Bem-vindo de volta</p>
                        <h2 id="login-title">Entre na sua conta</h2>
                        <p>Use seus dados de acesso para continuar.</p>
                    </div>

                    <LoginForm />
                </div>
            </section>
        </main>
    );
}
=======
import { apiFetch } from '@/lib/api';
type Health={service:string;status:string;timestamp:string};
export default async function Home(){ let h:Health|null=null; try{h=await apiFetch<Health>('/health',{cache:'no-store'});}catch{}
return <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center p-8"><p className="text-sm uppercase tracking-widest text-neutral-500">Plataforma para eventos</p><h1 className="mt-3 text-5xl font-bold">Party Hug</h1><p className="mt-6 text-lg text-neutral-600">Web criada automaticamente pelo Docker.</p><section className="mt-10 rounded-2xl border p-6"><h2 className="font-semibold">Conexão com a API</h2><p className="mt-2">Status: {h?.status ?? 'aguardando API'}</p></section></main>}
>>>>>>> 5b3435d0ce0bbc9a84831fef7e326461dc35b0b1
