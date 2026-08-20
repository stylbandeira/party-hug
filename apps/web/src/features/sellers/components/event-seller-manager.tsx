"use client";
import { Badge, Button, Card, ConfirmDialog, Input } from "@/components/ui";
import type { AuthenticatedUser } from "@/types/auth";
import type { Collaborator, SellerTeam } from "@/types/seller-team";
import { FormEvent, useCallback, useEffect, useState } from "react";
async function json<T = { message?: string; errors?: Record<string, string[]> }>(response: Response): Promise<T> {
  if (response.status === 204) return null as T;
  const contentType = response.headers.get("content-type") ?? "";
  const raw = await response.text();
  let body: { message?: string; errors?: Record<string, string[]> } | null = null;
  if (contentType.includes("application/json")) {
    try { body = JSON.parse(raw) as typeof body; } catch { /* handled below */ }
  }
  if (!response.ok) {
    const message = (body as { message?: string } | null)?.message;
    throw new Error(message ?? `O servidor respondeu com HTTP ${response.status}.`);
  }
  if (!body) throw new Error("O servidor devolveu uma resposta inválida. Verifique a API e tente novamente.");
  return body as T;
}
export function EventSellerManager({ eventId }: { eventId: string | number }) {
  const [team, setTeam] = useState<Collaborator[]>([]); const [assigned, setAssigned] = useState<AuthenticatedUser[]>([]); const [selected, setSelected] = useState<number[]>([]); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false); const [remove, setRemove] = useState<AuthenticatedUser | null>(null);
  const load = useCallback(async () => { const [teamData, assignedData] = await Promise.all([json<SellerTeam>(await fetch("/api/team")), json<AuthenticatedUser[]>(await fetch(`/api/events/${eventId}/sellers`))]); setTeam(teamData.collaborators.filter(row => row.status === "active")); setAssigned(assignedData); setSelected([]); }, [eventId]);
  useEffect(() => { void Promise.all([fetch("/api/team").then(json), fetch(`/api/events/${eventId}/sellers`).then(json)]).then(([teamData, assignedData]) => { setTeam((teamData as SellerTeam).collaborators.filter(row => row.status === "active")); setAssigned(assignedData as AuthenticatedUser[]); }).catch((error: Error) => setMessage(error.message)); }, [eventId]);
  const save = async () => { if (!selected.length) return; setBusy(true); try { await json(await fetch(`/api/events/${eventId}/sellers`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ seller_ids: selected }) })); await load(); setMessage("Atribuições salvas. Os eventos já estão disponíveis no aplicativo dos vendedores."); } catch (error) { setMessage((error as Error).message); } finally { setBusy(false); } };
  const invite = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setBusy(true); const form = event.currentTarget; try { await json(await fetch(`/api/events/${eventId}/sellers/invite`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) })); form.reset(); setMessage("Convite enviado. A atribuição será ativada automaticamente após o aceite."); } catch (error) { setMessage((error as Error).message); } finally { setBusy(false); } };
  const removeAssignment = async () => { if (!remove) return; setBusy(true); try { await json(await fetch(`/api/events/${eventId}/sellers/${remove.id}`, { method: "DELETE" })); setRemove(null); await load(); setMessage("Atribuição removida."); } catch (error) { setMessage((error as Error).message); } finally { setBusy(false); } };
  const assignedIds = new Set(assigned.map(row => row.id));
  return <Card className="event-seller-manager"><div><p className="eyebrow">Equipe do evento</p><h2>Vendedores autorizados</h2></div>{message && <p role="status">{message}</p>}<form className="companies-page__form" onSubmit={invite}><Input name="email" type="email" label="Convidar diretamente por e-mail" required/><Button loading={busy}>Convidar e atribuir</Button></form><div className="event-seller-manager__choices">{team.map(seller => <label key={seller.id}><input type="checkbox" disabled={assignedIds.has(seller.id)} checked={assignedIds.has(seller.id) || selected.includes(seller.id)} onChange={event => setSelected(current => event.target.checked ? [...current, seller.id] : current.filter(id => id !== seller.id))}/><span>{seller.name} <small>{seller.email}</small></span>{assignedIds.has(seller.id) && <Badge variant="success">Atribuído</Badge>}</label>)}</div><Button disabled={!selected.length} loading={busy} onClick={() => void save()}>Salvar atribuições</Button>{assigned.map(seller => <div className="event-seller-manager__assigned" key={seller.id}><span><strong>{seller.name}</strong> — {seller.email}</span><Button size="sm" variant="ghost" onClick={() => setRemove(seller)}>Remover</Button></div>)}<ConfirmDialog open={remove !== null} title="Remover atribuição?" description={`${remove?.name ?? "O vendedor"} deixará de atuar neste evento, mas continuará na lista de colaboradores.`} confirmLabel="Remover" danger loading={busy} onClose={() => setRemove(null)} onConfirm={() => void removeAssignment()}/></Card>;
}
