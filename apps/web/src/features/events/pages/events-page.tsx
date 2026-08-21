"use client";

import { EmptyState, ErrorState, Loading } from "@/components/ui";
import { AdminEventCard } from "@/features/admin-home/components/admin-event-card";
import { APP_ROUTES } from "@/routes/app-routes";
import { eventClient } from "@/services/events/event-client";
import type { EventResponse } from "@/types/event";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export function EventsPage() {
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(0);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(false);
    try { setEvents(await eventClient.list()); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let mounted = true;
    void eventClient.list()
      .then((data) => { if (mounted) setEvents(data); })
      .catch(() => { if (mounted) setError(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => { window.clearTimeout(initialTimer); window.clearInterval(timer); };
  }, []);

  const happeningNow = events.filter((event) => !["cancelled", "finished"].includes(event.status) && new Date(event.starts_at).getTime() <= now && new Date(event.ends_at).getTime() >= now);
  const activeEvents = events.filter((event) => !happeningNow.some((current) => current.id === event.id) && !["cancelled", "finished"].includes(event.status));

  return <section className="admin-page events-list-page">
    <div className="admin-page__heading admin-page__heading--action">
      <div><p className="eyebrow">Gestão</p><h1>Eventos</h1><p>Crie, organize e acompanhe seus eventos.</p></div>
      <Link className="ui-button" data-variant="primary" data-size="md" href={APP_ROUTES.adminNewEvent}>Novo evento</Link>
    </div>
    {loading && <Loading label="Carregando eventos…" size="lg" />}
    {!loading && error && <ErrorState title="Não foi possível carregar os eventos" actionLabel="Tentar novamente" onAction={loadEvents} />}
    {!loading && !error && events.length === 0 && <EmptyState title="Nenhum evento cadastrado" description="Crie um evento para começar." />}
    {!loading && !error && events.length > 0 && <>
      {happeningNow.length > 0 && <section className="events-list-page__section"><div className="admin-page__heading"><div><p className="eyebrow">Ao vivo</p><h2>Acontecendo agora</h2></div></div><div className="admin-event-grid">{happeningNow.map((event) => <AdminEventCard key={event.id} event={event} />)}</div></section>}
      <section className="events-list-page__section"><div className="admin-page__heading"><div><p className="eyebrow">Programação</p><h2>Eventos ativos</h2></div></div><div className="admin-event-grid">{activeEvents.map((event) => <AdminEventCard key={event.id} event={event} />)}</div></section>
      {events.filter((event) => event.status !== "active").length > 0 && <section className="events-list-page__section"><div className="admin-page__heading"><div><p className="eyebrow">Outros</p><h2>Rascunhos e encerrados</h2></div></div><div className="admin-event-grid">{events.filter((event) => event.status !== "active").map((event) => <AdminEventCard key={event.id} event={event} />)}</div></section>}
    </>}
  </section>;
}
