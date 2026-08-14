"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AuthError, authClient } from "@/services/auth/auth-client";
import type { RegisterRequest } from "@/types/auth";
import { APP_ROUTES } from "@/routes/app-routes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

const profiles = [
  { value: "admin", label: "Administrador", description: "Gerencie estabelecimentos", icon: "A" },
  { value: "company", label: "Empresa", description: "Gerencie eventos e vendas", icon: "E" },
  { value: "client", label: "Cliente", description: "Aproveite cada evento", icon: "C" },
] as const;

const digits = (value: string) => value.replace(/\D/g, "");
const registerSchema = z.object({
  userType: z.enum(["admin", "company", "client"]),
  companyDocument: z.enum(["cnpj", "cpf"]),
  name: z.string().trim().min(2, "Informe seu nome ou razão social."),
  email: z.string().trim().min(1, "Informe seu e-mail.").email("Digite um e-mail válido."),
  phone: z.string(),
  cpf: z.string(),
  cnpj: z.string(),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres.")
    .regex(/[A-Z]/, "Inclua pelo menos uma letra maiúscula.")
    .regex(/[a-z]/, "Inclua pelo menos uma letra minúscula.")
    .regex(/[0-9]/, "Inclua pelo menos um número.")
    .regex(/[@#$%!&*]/, "Inclua pelo menos um símbolo: @ # $ % ! & *."),
  passwordConfirmation: z.string(),
}).superRefine((data, context) => {
  const requiresCpf = data.userType !== "company" || data.companyDocument === "cpf";
  const requiresCnpj = data.userType === "company" && data.companyDocument === "cnpj";

  if (requiresCpf && digits(data.cpf).length !== 11) {
    context.addIssue({ code: "custom", path: ["cpf"], message: "Informe um CPF com 11 dígitos." });
  }
  if (requiresCnpj && digits(data.cnpj).length !== 14) {
    context.addIssue({ code: "custom", path: ["cnpj"], message: "Informe um CNPJ com 14 dígitos." });
  }
  if (data.password !== data.passwordConfirmation) {
    context.addIssue({ code: "custom", path: ["passwordConfirmation"], message: "As senhas não coincidem." });
  }
});

type RegisterFields = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const { register, handleSubmit, control, setValue, setError, clearErrors, formState: { errors, isSubmitting } } =
    useForm<RegisterFields>({
      resolver: zodResolver(registerSchema),
      defaultValues: { userType: "company", companyDocument: "cnpj", name: "", email: "", phone: "", cpf: "", cnpj: "", password: "", passwordConfirmation: "" },
    });
  const userType = useWatch({ control, name: "userType" });
  const companyDocument = useWatch({ control, name: "companyDocument" });
  const usesCpf = userType !== "company" || companyDocument === "cpf";

  const selectProfile = (profile: RegisterFields["userType"]) => {
    setValue("userType", profile, { shouldValidate: false });
    clearErrors(["cpf", "cnpj"]);
  };

  const submit = async (fields: RegisterFields) => {
    const payload: RegisterRequest = {
      name: fields.name.trim(),
      email: fields.email.trim(),
      password: fields.password,
      password_confirmation: fields.passwordConfirmation,
      user_type: fields.userType,
      phone: fields.phone || undefined,
      ...(usesCpf ? { cpf: fields.cpf } : { cnpj: fields.cnpj }),
    };

    try {
      await authClient.register(payload);
      router.replace(APP_ROUTES.login);
    } catch (error) {
      if (!(error instanceof AuthError)) {
        setError("root", { message: "Não foi possível criar sua conta. Tente novamente." });
        return;
      }

      const fieldMap: Record<string, keyof RegisterFields> = {
        name: "name",
        email: "email",
        password: "password",
        password_confirmation: "passwordConfirmation",
        user_type: "userType",
        cpf: "cpf",
        cnpj: "cnpj",
        phone: "phone",
      };
      let mappedError = false;

      for (const [apiField, messages] of Object.entries(error.errors ?? {})) {
        const field = fieldMap[apiField];
        const message = messages[0];
        if (field && message) {
          setError(field, { type: "server", message });
          mappedError = true;
        }
      }

      if (!mappedError) setError("root", { message: error.message });
    }
  };

  return (
    <form className="register-form" onSubmit={handleSubmit(submit)} noValidate>
      {errors.root && (
        <div className="form-alert" role="alert">
          <strong>Não foi possível criar sua conta</strong>
          <span>{errors.root.message}</span>
        </div>
      )}
      <fieldset className="profile-picker">
        <legend>Qual é o seu perfil?</legend>
        <div className="profile-grid">
          {profiles.map((profile) => (
            <button key={profile.value} className="profile-option" data-selected={userType === profile.value}
              type="button" onClick={() => selectProfile(profile.value)} aria-pressed={userType === profile.value}>
              <span className="profile-option__icon" aria-hidden="true">{profile.icon}</span>
              <span><strong>{profile.label}</strong><small>{profile.description}</small></span>
            </button>
          ))}
        </div>
        {errors.userType && <p className="field-error" role="alert">{errors.userType.message}</p>}
      </fieldset>

      <div className="register-form__divider" />
      <div className="register-fields">
        <Field id="name" label={userType === "company" ? "Razão social ou nome" : "Nome completo"} error={errors.name?.message}>
          <input id="name" autoComplete="name" placeholder={userType === "company" ? "Nome da empresa" : "Seu nome completo"}
            aria-invalid={Boolean(errors.name)} {...register("name")} />
        </Field>
        <Field id="email" label="E-mail" error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" placeholder="voce@exemplo.com"
            aria-invalid={Boolean(errors.email)} {...register("email")} />
        </Field>

        {userType === "company" && (
          <div className="form-field register-fields__wide">
            <span className="field-label">Documento da empresa</span>
            <div className="document-toggle" role="group" aria-label="Tipo de documento">
              {(["cnpj", "cpf"] as const).map((document) => (
                <button key={document} type="button" data-selected={companyDocument === document}
                  onClick={() => { setValue("companyDocument", document); clearErrors(["cpf", "cnpj"]); }}>
                  {document.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}

        {usesCpf ? (
          <Field id="cpf" label="CPF" error={errors.cpf?.message}>
            <input id="cpf" inputMode="numeric" placeholder="000.000.000-00" aria-invalid={Boolean(errors.cpf)} {...register("cpf")} />
          </Field>
        ) : (
          <Field id="cnpj" label="CNPJ" error={errors.cnpj?.message}>
            <input id="cnpj" inputMode="numeric" placeholder="00.000.000/0000-00" aria-invalid={Boolean(errors.cnpj)} {...register("cnpj")} />
          </Field>
        )}
        <Field id="phone" label="Telefone (opcional)" error={errors.phone?.message}>
          <input id="phone" type="tel" autoComplete="tel" placeholder="(00) 00000-0000" aria-invalid={Boolean(errors.phone)} {...register("phone")} />
        </Field>
        <Field id="password" label="Senha" error={errors.password?.message}>
          <input id="password" type="password" autoComplete="new-password" placeholder="Crie uma senha forte"
            aria-invalid={Boolean(errors.password)} {...register("password")} />
        </Field>
        <Field id="passwordConfirmation" label="Confirmar senha" error={errors.passwordConfirmation?.message}>
          <input id="passwordConfirmation" type="password" autoComplete="new-password" placeholder="Repita sua senha"
            aria-invalid={Boolean(errors.passwordConfirmation)} {...register("passwordConfirmation")} />
        </Field>
      </div>

      <p className="password-hint">Use 8 ou mais caracteres, com maiúscula, minúscula, número e símbolo.</p>
      <button className="primary-button register-submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Criando conta…" : "Criar conta"}<span aria-hidden="true">→</span>
      </button>
      <p className="signup-copy register-login-link">Já possui cadastro? <Link href={APP_ROUTES.login}>Entre na sua conta</Link></p>
    </form>
  );
}

type FieldProps = { id: string; label: string; error?: string; children: React.ReactNode };

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="form-field register-field">
      <label htmlFor={id}>{label}</label>
      <div className="register-input">{children}</div>
      {error && <p className="field-error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}
