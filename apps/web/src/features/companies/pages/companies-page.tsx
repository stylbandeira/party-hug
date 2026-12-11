"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, type TableColumn } from "@/components/ui/table";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { useAuth } from "@/hooks/use-auth";
import { APP_ROUTES } from "@/routes/app-routes";
import { authClient } from "@/services/auth/auth-client";
import type { AuthenticatedUser } from "@/types/auth";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type ValidationErrors = Record<string, string[]>;

class ApiError extends Error {
  constructor(message: string, public readonly errors?: ValidationErrors) {
    super(message);
  }
}

async function json(response: Response) {
  const body = await response.json();
  if (!response.ok) throw new ApiError(body.message ?? "Não foi possível concluir a operação.", body.errors);
  return body;
}

function CompanyManagement() {
  const [companies, setCompanies] = useState<AuthenticatedUser[]>([]);
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<number | "form" | null>(null);
  const { refreshSession } = useAuth();
  const router = useRouter();
  const load = useCallback(async () => setCompanies(await json(await fetch("/api/companies"))), []);

  useEffect(() => {
    void fetch("/api/companies").then(json).then(setCompanies).catch((error: Error) => setMessage(error.message));
  }, []);

  const filteredCompanies = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    if (!term) return companies;
    return companies.filter((company) => [company.name, company.email, company.cpf, company.cnpj]
      .some((value) => value?.toLocaleLowerCase("pt-BR").includes(term)));
  }, [companies, query]);

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy("form");
    setMessage("");
    setFieldErrors({});
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    try {
      await json(await fetch("/api/companies", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, password_confirmation: values.password }) }));
      form.reset();
      await load();
      setMessage("Estabelecimento cadastrado com sucesso.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir a operação.");
      if (error instanceof ApiError) setFieldErrors(error.errors ?? {});
    } finally {
      setBusy(null);
    }
  };

  const toggle = async (company: AuthenticatedUser) => {
    setBusy(company.id);
    try {
      await json(await fetch(`/api/companies/${company.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: company.name, email: company.email, cpf: company.cpf, cnpj: company.cnpj, phone: company.phone, status: company.status === "active" ? "inactive" : "active" }) }));
      await load();
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const impersonate = async (company: AuthenticatedUser) => {
    if (company.status !== "active" || !window.confirm(`Acessar temporariamente o painel de ${company.name}?`)) return;
    setBusy(company.id);
    setMessage("");
    try {
      await authClient.startImpersonation(company.id);
      await refreshSession();
      router.replace(APP_ROUTES.admin);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível acessar o estabelecimento.");
      setBusy(null);
    }
  };

  const columns: readonly TableColumn<AuthenticatedUser>[] = [
    { key: "name", header: "Estabelecimento", render: (row) => <><strong>{row.name}</strong><small className="product-description">{row.email}</small></> },
    { key: "document", header: "Documento", render: (row) => row.cnpj ?? row.cpf ?? "—" },
    { key: "status", header: "Status", render: (row) => row.status === "active" ? "Ativo" : "Inativo" },
    { key: "actions", header: "Ações", render: (row) => <div className="company-actions"><Button size="sm" disabled={row.status !== "active" || busy !== null} loading={busy === row.id} onClick={() => void impersonate(row)}>Acessar painel</Button><Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => void toggle(row)}>{row.status === "active" ? "Desativar" : "Ativar"}</Button></div> },
  ];

  return <section className="admin-page companies-page"><div className="admin-page__heading"><p className="eyebrow">Plataforma</p><h1>Estabelecimentos</h1><p>Cadastre, localize e acesse temporariamente o ambiente de um estabelecimento.</p></div>{message && <div className="products-page__message" role="status">{message}</div>}<form className="products-page__card companies-page__form" onSubmit={create}><h2>Novo estabelecimento</h2><Input name="name" label="Razão social ou nome" error={fieldErrors.name?.[0]} required/><Input name="email" label="E-mail de acesso" type="email" error={fieldErrors.email?.[0]} required/><Input name="cnpj" label="CNPJ" placeholder="00.000.000/0000-00" error={fieldErrors.cnpj?.[0]} required/><Input name="phone" label="Telefone" error={fieldErrors.phone?.[0]}/><Input name="password" label="Senha inicial" type="password" minLength={8} error={fieldErrors.password?.[0]} required/><Button loading={busy === "form"}>Cadastrar estabelecimento</Button></form><div className="products-page__catalog"><div className="admin-page__heading admin-page__heading--action"><h2>Cadastrados ({filteredCompanies.length})</h2><Input name="company-search" label="Pesquisar" placeholder="Nome, e-mail, CPF ou CNPJ" value={query} onChange={(event) => setQuery(event.target.value)}/></div>{filteredCompanies.length ? <Table caption="Estabelecimentos cadastrados" columns={columns} rows={filteredCompanies} rowKey={(row) => row.id}/> : <p>Nenhum estabelecimento encontrado.</p>}</div></section>;
}

export function CompaniesPage() {
  return <ProtectedRoute allowedProfiles={["admin"]}><CompanyManagement /></ProtectedRoute>;
}
