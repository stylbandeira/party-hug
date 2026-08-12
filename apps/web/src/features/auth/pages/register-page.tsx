import { BrandLogo } from "@/components/brand-logo";
import { RegisterForm } from "@/features/auth/components/register-form";
import { APP_ROUTES } from "@/routes/app-routes";
import Link from "next/link";

export function RegisterPage() {
  return (
    <main className="register-shell">
      <header className="register-header">
        <BrandLogo compact />
        <p>Já tem uma conta? <Link href={APP_ROUTES.login}>Entrar</Link></p>
      </header>
      <section className="register-card" aria-labelledby="register-title">
        <div className="register-heading">
          <p className="eyebrow">Comece agora</p>
          <h1 id="register-title">Crie sua conta</h1>
          <p>Escolha seu perfil para personalizarmos seu cadastro.</p>
        </div>
        <RegisterForm />
      </section>
    </main>
  );
}
