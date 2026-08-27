import { BrandLogo } from "@/components/brand-logo";
import { RegisterForm } from "@/features/auth/components/register-form";
import { APP_ROUTES } from "@/routes/app-routes";
import Link from "next/link";

export function RegisterPage() {
  return (
    <main className="establishment-register">
      <header className="establishment-register__header">
        <Link href={APP_ROUTES.landing}><BrandLogo compact /></Link>
        <p>Já tem uma conta? <Link href={APP_ROUTES.login}>Entrar</Link></p>
      </header>
      <section className="establishment-register__layout" aria-labelledby="register-title">
        <div className="establishment-register__intro">
          <p className="landing-kicker">Comece agora</p>
          <h1 id="register-title">Cadastre seu evento.</h1>
          <p>Leva poucos minutos. Depois, seu painel estará pronto para você criar o primeiro evento.</p>
          <ul><li>Gestão completa em um só lugar</li><li>Dados de vendas em tempo real</li><li>Sem burocracia para começar</li></ul>
        </div>
        <div className="establishment-register__card"><h2>Dados do estabelecimento</h2><p>Todos os campos são necessários para criar seu acesso.</p><RegisterForm /></div>
      </section>
    </main>
  );
}
