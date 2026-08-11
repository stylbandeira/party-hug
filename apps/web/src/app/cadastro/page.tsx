import { BrandLogo } from "@/components/brand-logo";
import { RegisterForm } from "@/components/auth/register-form";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="register-shell">
      <header className="register-header">
        <BrandLogo compact />
        <p>Já tem uma conta? <Link href="/">Entrar</Link></p>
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
