"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, type TableColumn } from "@/components/ui/table";
import type { Product, ProductImportResult } from "@/types/product";
import { FormEvent, useCallback, useEffect, useState } from "react";

const columns: readonly TableColumn<Product>[] = [
  { key: "name", header: "Produto", render: (row) => <><strong>{row.name}</strong>{row.description && <small className="product-description">{row.description}</small>}</> },
  { key: "price", header: "Preço", render: (row) => Number(row.price).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) },
  { key: "status", header: "Status", render: (row) => row.status === "active" ? "Ativo" : "Inativo" },
  { key: "source", header: "Origem", render: (row) => row.source === "manual" ? "Manual" : row.source === "csv" ? "CSV" : `PDV · ${row.source}` },
];
async function result(response: Response) { const body = await response.json(); if (!response.ok) throw new Error(body.message ?? "Não foi possível concluir a operação."); return body; }
export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const load = useCallback(async () => { try { setProducts(await result(await fetch("/api/products"))); } catch (e) { setMessage((e as Error).message); } }, []);
  useEffect(() => {
    void fetch("/api/products").then(result).then(setProducts).catch((error: Error) => setMessage(error.message));
  }, []);
  const finish = async (summary?: ProductImportResult) => { if (summary) setMessage(`${summary.created} criado(s), ${summary.updated} atualizado(s)${summary.errors.length ? ` e ${summary.errors.length} ignorado(s)` : ""}.`); await load(); setBusy(false); };
  const create = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setBusy(true); setMessage(""); const form = new FormData(event.currentTarget); try { await result(await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)) })); event.currentTarget.reset(); await finish(); setMessage("Produto criado com sucesso."); } catch (e) { setMessage((e as Error).message); setBusy(false); } };
  const upload = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setBusy(true); try { const response = await result(await fetch("/api/products/import", { method: "POST", body: new FormData(event.currentTarget) })); await finish(response.data); } catch (e) { setMessage((e as Error).message); setBusy(false); } };
  const sync = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setBusy(true); try { const response = await result(await fetch("/api/products/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) })); await finish(response.data); } catch (e) { setMessage((e as Error).message); setBusy(false); } };
  return <section className="admin-page products-page"><div className="admin-page__heading"><p className="eyebrow">Catálogo</p><h1>Produtos</h1><p>Cadastre individualmente, importe uma planilha CSV ou sincronize seu PDV.</p></div>{message && <div className="products-page__message" role="status">{message}</div>}<div className="products-page__forms"><form className="products-page__card" onSubmit={create}><h2>Novo produto</h2><Input name="name" label="Nome" required maxLength={255}/><Input name="description" label="Descrição" maxLength={5000}/><Input name="price" label="Preço" type="number" min="0" step="0.01" required/><Select name="status" label="Status" options={[{ label: "Ativo", value: "active" }, { label: "Inativo", value: "inactive" }]}/><Button loading={busy}>Criar produto</Button></form><form className="products-page__card" onSubmit={upload}><h2>Importar CSV</h2><p>Colunas aceitas: nome, descrição, preço e status. Separadores vírgula e ponto e vírgula são reconhecidos.</p><Input name="file" label="Arquivo CSV" type="file" accept=".csv,text/csv" required/><Button loading={busy} variant="secondary">Importar arquivo</Button></form><form className="products-page__card" onSubmit={sync}><h2>Conectar ao PDV</h2><Input name="source" label="Identificador da integração" placeholder="meu-pdv" pattern="[A-Za-z0-9_-]+" required/><Input name="url" label="URL de produtos" type="url" placeholder="https://pdv.exemplo.com/api/products" required/><Input name="token" label="Token Bearer (opcional)" type="password"/><Button loading={busy} variant="secondary">Sincronizar agora</Button></form></div><div className="products-page__catalog"><h2>Catálogo ({products.length})</h2>{products.length ? <Table caption="Produtos cadastrados" columns={columns} rows={products} rowKey={(row) => row.id}/> : <p>Nenhum produto cadastrado.</p>}</div></section>;
}
