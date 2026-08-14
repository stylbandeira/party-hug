"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AuthError } from "@/services/auth/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { APP_ROUTES } from "@/routes/app-routes";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Digite um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
});

type LoginFields = z.infer<typeof loginSchema>;

const destinationFor = (profile: "admin" | "company" | "seller" | "client" | null) => {
  if (profile === "admin") return APP_ROUTES.adminCompanies;
  if (profile === "company") return APP_ROUTES.admin;
  return APP_ROUTES.dashboard;
};

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login, status, userType } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (status === "authenticated") router.replace(destinationFor(userType));
  }, [router, status, userType]);

  const submit = async (fields: LoginFields) => {
    try {
      const session = await login(fields);
      router.replace(destinationFor(session.profile));
    } catch (error) {
      setError("root", {
        message: error instanceof AuthError ? error.message : "Não foi possível entrar. Tente novamente.",
      });
    }
  };

  return (
    <form className="login-form" onSubmit={handleSubmit(submit)} noValidate>
      {errors.root && (
        <div className="form-alert" role="alert">
          <strong>Não foi possível entrar</strong>
          <span>{errors.root.message}</span>
        </div>
      )}
      <div className="form-field">
        <label htmlFor="email">E-mail</label>
        <div className="input-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Zm2.2.1 6.8 5 6.8-5" />
          </svg>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p className="field-error" id="email-error" role="alert">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="form-field">
        <div className="label-row">
          <label htmlFor="password">Senha</label>
          <button className="text-button" type="button">
            Esqueci minha senha
          </button>
        </div>
        <div className="input-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="10" width="14" height="10" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Digite sua senha"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
          <button
            className="password-toggle"
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            {showPassword ? "Ocultar" : "Mostrar"}
          </button>
        </div>
        {errors.password && (
          <p className="field-error" id="password-error" role="alert">
            {errors.password.message}
          </p>
        )}
      </div>

      <button className="primary-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Entrando…" : "Entrar"}
        <span aria-hidden="true">→</span>
      </button>

      <p className="signup-copy">
        Ainda não tem uma conta? <Link href={APP_ROUTES.register}>Cadastre-se</Link>
      </p>
    </form>
  );
}
