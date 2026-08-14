"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { APP_ROUTES } from "@/routes/app-routes";
import { AuthError, authClient } from "@/services/auth/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

const digits = (value: string) => value.replace(/\D/g, "");
const schema = z.object({
  establishmentName: z.string().trim().min(2, "Informe o nome do estabelecimento."),
  responsibleName: z.string().trim().min(2, "Informe o nome do responsável."),
  email: z.string().trim().email("Digite um e-mail válido."),
  phone: z.string().refine((value) => digits(value).length >= 10, "Informe um telefone válido."),
  documentType: z.enum(["cnpj", "cpf"]), cpf: z.string(), cnpj: z.string(),
  password: z.string().min(8, "Use pelo menos 8 caracteres.").regex(/[A-Z]/, "Inclua uma letra maiúscula.").regex(/[a-z]/, "Inclua uma letra minúscula.").regex(/[0-9]/, "Inclua um número.").regex(/[^A-Za-z0-9]/, "Inclua um símbolo."),
  passwordConfirmation: z.string(), termsAccepted: z.boolean().refine(Boolean, "Aceite os termos e a política de privacidade."),
}).superRefine((data, context) => {
  const length = data.documentType === "cpf" ? 11 : 14;
  const field = data.documentType;
  if (digits(data[field]).length !== length) context.addIssue({ code: "custom", path: [field], message: `Informe um ${field.toUpperCase()} com ${length} dígitos.` });
  if (data.password !== data.passwordConfirmation) context.addIssue({ code: "custom", path: ["passwordConfirmation"], message: "As senhas não coincidem." });
});
type Fields = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const { register, handleSubmit, control, setValue, setError, clearErrors, formState: { errors, isSubmitting, isSubmitSuccessful } } = useForm<Fields>({ resolver: zodResolver(schema), defaultValues: { establishmentName: "", responsibleName: "", email: "", phone: "", documentType: "cnpj", cpf: "", cnpj: "", password: "", passwordConfirmation: "", termsAccepted: false } });
  const documentType = useWatch({ control, name: "documentType" });

  const submit = async (fields: Fields) => {
    try {
      const response = await fetch("/api/auth/register-establishment", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ establishment_name: fields.establishmentName.trim(), responsible_name: fields.responsibleName.trim(), email: fields.email.trim(), phone: fields.phone, document_type: fields.documentType, [fields.documentType]: fields[fields.documentType], password: fields.password, password_confirmation: fields.passwordConfirmation, terms_accepted: fields.termsAccepted }) });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new AuthError(response.status, payload?.message ?? "Não foi possível concluir o cadastro.", payload?.errors);
      await authClient.login({ email: fields.email.trim(), password: fields.password });
      router.replace(APP_ROUTES.admin);
    } catch (error) {
      if (error instanceof AuthError) {
        const map: Record<string, keyof Fields> = { establishment_name: "establishmentName", responsible_name: "responsibleName", email: "email", phone: "phone", cpf: "cpf", cnpj: "cnpj", password: "password", password_confirmation: "passwordConfirmation", terms_accepted: "termsAccepted" };
        let mapped = false;
        Object.entries(error.errors ?? {}).forEach(([key, messages]) => { if (map[key] && messages[0]) { setError(map[key], { type: "server", message: messages[0] }); mapped = true; } });
        if (!mapped) setError("root", { message: error.message });
      } else setError("root", { message: "Sua conta foi criada, mas não foi possível entrar automaticamente. Tente fazer login." });
    }
  };

  return <form className="establishment-form" onSubmit={handleSubmit(submit)} noValidate>
    {errors.root && <div className="form-alert" role="alert">{errors.root.message}</div>}
    {isSubmitSuccessful && <p className="sr-only" role="status">Cadastro recebido. Redirecionando para o painel.</p>}
    <div className="establishment-form__grid">
      <Field id="establishmentName" label="Nome do estabelecimento" error={errors.establishmentName?.message}><input id="establishmentName" autoComplete="organization" placeholder="Ex.: Clube Aurora" aria-invalid={!!errors.establishmentName} aria-describedby={errors.establishmentName ? "establishmentName-error" : undefined} {...register("establishmentName")}/></Field>
      <Field id="responsibleName" label="Nome do responsável" error={errors.responsibleName?.message}><input id="responsibleName" autoComplete="name" placeholder="Seu nome completo" aria-invalid={!!errors.responsibleName} {...register("responsibleName")}/></Field>
      <Field id="email" label="E-mail de acesso" error={errors.email?.message}><input id="email" type="email" autoComplete="email" placeholder="voce@estabelecimento.com" aria-invalid={!!errors.email} {...register("email")}/></Field>
      <Field id="phone" label="Telefone" error={errors.phone?.message}><input id="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="(81) 99999-0000" aria-invalid={!!errors.phone} {...register("phone")}/></Field>
      <fieldset className="document-field"><legend>Documento do estabelecimento</legend><div className="document-toggle">{(["cnpj", "cpf"] as const).map(type => <button key={type} type="button" aria-pressed={documentType === type} data-selected={documentType === type} onClick={() => { setValue("documentType", type); clearErrors(["cpf", "cnpj"]); }}>{type.toUpperCase()}</button>)}</div></fieldset>
      <Field id={documentType} label={documentType.toUpperCase()} error={errors[documentType]?.message}><input id={documentType} inputMode="numeric" placeholder={documentType === "cnpj" ? "00.000.000/0000-00" : "000.000.000-00"} aria-invalid={!!errors[documentType]} {...register(documentType)}/></Field>
      <Field id="password" label="Senha" error={errors.password?.message}><input id="password" type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" aria-invalid={!!errors.password} {...register("password")}/></Field>
      <Field id="passwordConfirmation" label="Confirme a senha" error={errors.passwordConfirmation?.message}><input id="passwordConfirmation" type="password" autoComplete="new-password" placeholder="Repita a senha" aria-invalid={!!errors.passwordConfirmation} {...register("passwordConfirmation")}/></Field>
    </div>
    <p className="password-hint">Use maiúscula, minúscula, número e símbolo.</p>
    <label className="terms-check"><input type="checkbox" {...register("termsAccepted")}/><span>Li e aceito os <Link href="/termos">Termos de Uso</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.</span></label>
    {errors.termsAccepted && <p id="termsAccepted-error" className="field-error" role="alert">{errors.termsAccepted.message}</p>}
    <button className="landing-button establishment-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Criando seu acesso…" : "Criar conta e acessar painel"}<span aria-hidden="true">→</span></button>
  </form>;
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) { return <div className="form-field establishment-field"><label htmlFor={id}>{label}</label>{children}{error && <p className="field-error" id={`${id}-error`} role="alert">{error}</p>}</div>; }
