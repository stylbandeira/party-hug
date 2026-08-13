"use client";

import { Button, DatePicker, Input, Select, type SelectOption } from "@/components/ui";
import { eventClient } from "@/services/events/event-client";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { EMPTY_REPORT_FILTERS, normalizeReportFilters, type ReportFiltersValue, validateReportPeriod } from "../report-filters";

export function ReportFilterForm({ onApply }: { onApply: (filters: ReportFiltersValue) => void }) {
  const [filters, setFilters] = useState<ReportFiltersValue>(EMPTY_REPORT_FILTERS);
  const [events, setEvents] = useState<SelectOption[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventError, setEventError] = useState(false);
  const [periodError, setPeriodError] = useState<string>();

  useEffect(() => {
    let mounted = true;
    void eventClient.list()
      .then((items) => { if (mounted) setEvents(items.map((event) => ({ label: event.name, value: String(event.id) }))); })
      .catch(() => { if (mounted) setEventError(true); })
      .finally(() => { if (mounted) setLoadingEvents(false); });
    return () => { mounted = false; };
  }, []);

  const eventPlaceholder = useMemo(() => {
    if (loadingEvents) return "Carregando eventos…";
    if (eventError) return "Eventos indisponíveis";
    return "Todos os eventos";
  }, [eventError, loadingEvents]);

  const update = (field: keyof ReportFiltersValue, value: string) => {
    setFilters((current) => ({ ...current, [field]: value }));
    if (field === "dateFrom" || field === "dateTo") setPeriodError(undefined);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateReportPeriod(filters);
    setPeriodError(error);
    if (!error) onApply(normalizeReportFilters(filters));
  };

  const clear = () => {
    setFilters(EMPTY_REPORT_FILTERS);
    setPeriodError(undefined);
    onApply(EMPTY_REPORT_FILTERS);
  };

  return (
    <form className="report-filters" onSubmit={submit}>
      <div className="report-filters__heading">
        <div><h2>Filtros</h2><p>Refine os dados exibidos nos relatórios.</p></div>
        <Button onClick={clear} size="sm" type="button" variant="ghost">Limpar filtros</Button>
      </div>
      <div className="report-filters__grid">
        <DatePicker label="Período inicial" name="report_date_from" value={filters.dateFrom} max={filters.dateTo || undefined} onChange={(event) => update("dateFrom", event.target.value)} />
        <DatePicker label="Período final" name="report_date_to" value={filters.dateTo} min={filters.dateFrom || undefined} error={periodError} onChange={(event) => update("dateTo", event.target.value)} />
        <Select label="Evento" name="report_event" value={filters.eventId} options={events} placeholder={eventPlaceholder} disabled={loadingEvents || eventError} onChange={(event) => update("eventId", event.target.value)} />
        <Input label="Produto" name="report_product" value={filters.product} placeholder="Nome do produto" onChange={(event) => update("product", event.target.value)} />
        <Input label="Cliente" name="report_client" value={filters.client} placeholder="Nome, CPF ou cartão" onChange={(event) => update("client", event.target.value)} />
      </div>
      <div className="report-filters__actions"><Button type="submit">Aplicar filtros</Button></div>
    </form>
  );
}
