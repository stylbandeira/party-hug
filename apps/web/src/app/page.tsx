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
