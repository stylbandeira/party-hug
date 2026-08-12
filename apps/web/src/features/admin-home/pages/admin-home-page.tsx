"use client";

import { EmptyState, ErrorState, Loading } from "@/components/ui";
import { APP_ROUTES } from "@/routes/app-routes";
import { eventClient } from "@/services/events/event-client";
import type { EventResponse } from "@/types/event";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminEventSection } from "../components/admin-event-section";
import { groupAdminEvents } from "../group-admin-events";

export function AdminHomePage() {
  const router = useRouter();
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      setEvents(await eventClient.list());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    void eventClient.list()
      .then((loadedEvents) => { if (mounted) setEvents(loadedEvents); })
      .catch(() => { if (mounted) setError(true); })
      .finally(() => { if (mounted) setLoading(false); });

    return () => { mounted = false; };
  }, []);
  const groups = useMemo(() => groupAdminEvents(events), [events]);

  return (
    <section className="admin-page admin-home">
      <div className="admin-page__heading admin-page__heading--action">
        <div><p className="eyebrow">Visão geral</p><h1>Seus eventos</h1><p>Acompanhe o que está acontecendo agora e prepare os próximos eventos.</p></div>
        <Link className="ui-button admin-home__create" data-variant="primary" data-size="md" href={APP_ROUTES.adminNewEvent}>Criar evento</Link>
      </div>

      {loading && <Loading label="Carregando eventos…" size="lg" />}
      {!loading && error && <ErrorState title="Não foi possível carregar os eventos" description="Verifique a conexão com a API e tente novamente." actionLabel="Tentar novamente" onAction={loadEvents} />}
      {!loading && !error && events.length === 0 && <EmptyState title="Nenhum evento cadastrado" description="Crie seu primeiro evento para começar a acompanhar a operação na Home." actionLabel="Criar primeiro evento" onAction={() => router.push(APP_ROUTES.adminNewEvent)} />}
      {!loading && !error && events.length > 0 && <div className="admin-home__sections">
        <AdminEventSection title="Eventos ativos" description="Eventos acontecendo neste momento." emptyMessage="Nenhum evento ativo agora." events={groups.active} />
        <AdminEventSection title="Próximos eventos" description="Eventos programados a partir de agora." emptyMessage="Nenhum próximo evento programado." events={groups.upcoming} />
        <AdminEventSection title="Últimos eventos" description="Eventos encerrados recentemente." emptyMessage="Nenhum evento encerrado para exibir." events={groups.latest} />
      </div>}
    </section>
  );
}
