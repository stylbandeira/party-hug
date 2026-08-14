"use client";

import { Button, Card, ErrorState, Input, Loading } from "@/components/ui";
import { useAuth } from "@/hooks/use-auth";
import { ProfileApiError, profileClient } from "@/services/profile/profile-client";
import type { ProfileResponse, UpdateProfileRequest } from "@/types/profile";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type ProfileFields = { name: string; email: string; cpf: string; cnpj: string; phone: string };
type ProfileField = keyof ProfileFields;
const emptyFields: ProfileFields = { name: "", email: "", cpf: "", cnpj: "", phone: "" };
const profileLabels = { admin: "Administrador", company: "Empresa", seller: "Vendedor", client: "Cliente" } as const;

function fieldsFromProfile(profile: ProfileResponse): ProfileFields {
  return {
    name: profile.user.name,
    email: profile.user.email,
    cpf: profile.profile.cpf ?? "",
    cnpj: profile.profile.cnpj ?? "",
    phone: profile.profile.phone ?? "",
  };
}

export function ProfilePage() {
  const { refreshSession } = useAuth();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [fields, setFields] = useState<ProfileFields>(emptyFields);
  const [errors, setErrors] = useState<Partial<Record<ProfileField | "root", string>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setLoadError(false);
    try {
      const result = await profileClient.show();
      setProfile(result); setFields(fieldsFromProfile(result));
    } catch { setLoadError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let mounted = true;
    void profileClient.show()
      .then((result) => { if (mounted) { setProfile(result); setFields(fieldsFromProfile(result)); } })
      .catch(() => { if (mounted) setLoadError(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const update = (field: ProfileField, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, root: undefined }));
    setSaved(false);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setSaving(true); setSaved(false); setErrors({});
    const payload: UpdateProfileRequest = {
      name: fields.name.trim(), email: fields.email.trim(), cpf: fields.cpf || null,
      phone: fields.phone || null, ...(profile.user_type === "company" ? { cnpj: fields.cnpj || null } : {}),
    };
    try {
      const result = await profileClient.update(payload);
      setProfile(result); setFields(fieldsFromProfile(result)); setSaved(true);
      await refreshSession();
    } catch (error) {
      if (error instanceof ProfileApiError && error.errors) {
        const nextErrors: Partial<Record<ProfileField, string>> = {};
        for (const [field, messages] of Object.entries(error.errors)) {
          if (field in fields && messages[0]) nextErrors[field as ProfileField] = messages[0];
        }
        setErrors(Object.keys(nextErrors).length ? nextErrors : { root: error.message });
      } else setErrors({ root: error instanceof Error ? error.message : "Não foi possível atualizar o perfil." });
    } finally { setSaving(false); }
  };

  return (
    <section className="admin-page profile-page">
      <div className="admin-page__heading"><p className="eyebrow">Sua conta</p><h1>Perfil</h1><p>Visualize e mantenha seus dados cadastrais atualizados.</p></div>
      {loading && <Loading label="Carregando perfil…" size="lg" />}
      {!loading && loadError && <ErrorState title="Não foi possível carregar o perfil" description="Verifique sua conexão e tente novamente." actionLabel="Tentar novamente" onAction={load} />}
      {!loading && profile && (
        <Card className="profile-card">
          <div className="profile-card__heading"><div><span>Tipo de conta</span><strong>{profileLabels[profile.user_type]}</strong></div><span className="profile-card__status">{profile.user.status === "active" ? "Ativo" : "Inativo"}</span></div>
          <form className="profile-form" onSubmit={submit} noValidate>
            {errors.root && <div className="form-alert" role="alert"><strong>Não foi possível salvar</strong><span>{errors.root}</span></div>}
            {saved && <div className="profile-form__success" role="status">Perfil atualizado com sucesso.</div>}
            <div className="profile-form__grid">
              <Input label={profile.user_type === "company" ? "Nome ou razão social" : "Nome completo"} name="profile_name" autoComplete="name" value={fields.name} error={errors.name} required onChange={(event) => update("name", event.target.value)} />
              <Input label="E-mail" name="profile_email" type="email" autoComplete="email" value={fields.email} error={errors.email} required onChange={(event) => update("email", event.target.value)} />
              <Input label="CPF" name="profile_cpf" inputMode="numeric" value={fields.cpf} error={errors.cpf} placeholder="000.000.000-00" required={profile.user_type !== "company"} onChange={(event) => update("cpf", event.target.value)} />
              {profile.user_type === "company" && <Input label="CNPJ" name="profile_cnpj" inputMode="numeric" value={fields.cnpj} error={errors.cnpj} placeholder="00.000.000/0000-00" helperText="Informe CPF ou CNPJ." onChange={(event) => update("cnpj", event.target.value)} />}
              <Input label="Telefone" name="profile_phone" type="tel" autoComplete="tel" value={fields.phone} error={errors.phone} placeholder="(00) 00000-0000" onChange={(event) => update("phone", event.target.value)} />
            </div>
            <div className="profile-form__actions"><Button loading={saving} type="submit">Salvar alterações</Button></div>
          </form>
        </Card>
      )}
    </section>
  );
}
