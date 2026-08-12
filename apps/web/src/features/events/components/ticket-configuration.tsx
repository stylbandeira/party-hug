"use client";

import { Button, DatePicker, Input, TimePicker } from "@/components/ui";

export type TicketBatchDraft = {
  id: string;
  name: string;
  ticketPrice: string;
  ticketPriceWithCredit: string;
  consumptionCredit: string;
  quantity: string;
  startsAtDate: string;
  startsAtTime: string;
  endsAtDate: string;
  endsAtTime: string;
};

export type TicketTypeDraft = {
  id: string;
  name: string;
  batches: TicketBatchDraft[];
};

type TicketConfigurationProps = {
  value: TicketTypeDraft[];
  onChange: (value: TicketTypeDraft[]) => void;
  disabled?: boolean;
};

let draftSequence = 0;
const draftId = (prefix: string) => `${prefix}-${++draftSequence}`;

const newBatch = (): TicketBatchDraft => ({
  id: draftId("batch"),
  name: "",
  ticketPrice: "",
  ticketPriceWithCredit: "",
  consumptionCredit: "",
  quantity: "",
  startsAtDate: "",
  startsAtTime: "",
  endsAtDate: "",
  endsAtTime: "",
});

const newTicketType = (): TicketTypeDraft => ({ id: draftId("ticket-type"), name: "", batches: [] });

export function TicketConfiguration({ value, onChange, disabled = false }: TicketConfigurationProps) {
  const updateType = (typeId: string, changes: Partial<TicketTypeDraft>) => {
    onChange(value.map((ticketType) => ticketType.id === typeId ? { ...ticketType, ...changes } : ticketType));
  };

  const updateBatch = (typeId: string, batchId: string, changes: Partial<TicketBatchDraft>) => {
    onChange(value.map((ticketType) => ticketType.id === typeId
      ? { ...ticketType, batches: ticketType.batches.map((batch) => batch.id === batchId ? { ...batch, ...changes } : batch) }
      : ticketType));
  };

  return (
    <section className="ticket-configuration" aria-labelledby="ticket-configuration-title">
      <div className="ticket-configuration__header">
        <div>
          <h2 id="ticket-configuration-title">Ingressos</h2>
          <p>Configure tipos como Pista, VIP ou Camarote e seus respectivos lotes.</p>
        </div>
        <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={() => onChange([...value, newTicketType()])}>
          <span aria-hidden="true">＋</span> Adicionar tipo de ingresso
        </Button>
      </div>

      {value.length === 0 && (
        <div className="ticket-configuration__empty">
          <p>Nenhum tipo de ingresso configurado.</p>
          <span>Você pode criar o evento sem ingressos e configurá-los posteriormente.</span>
        </div>
      )}

      <div className="ticket-types">
        {value.map((ticketType, typeIndex) => (
          <article className="ticket-type" key={ticketType.id}>
            <div className="ticket-type__header">
              <h3>Tipo de ingresso {typeIndex + 1}</h3>
              <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => onChange(value.filter(({ id }) => id !== ticketType.id))}>Remover tipo</Button>
            </div>
            <Input label="Nome do tipo" placeholder="Ex.: VIP" value={ticketType.name} disabled={disabled} onChange={(event) => updateType(ticketType.id, { name: event.target.value })} />

            <div className="ticket-batches">
              {ticketType.batches.map((batch, batchIndex) => (
                <fieldset className="ticket-batch" key={batch.id}>
                  <legend>Lote {batchIndex + 1}</legend>
                  <Button className="ticket-batch__remove" type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => updateType(ticketType.id, { batches: ticketType.batches.filter(({ id }) => id !== batch.id) })}>Remover lote</Button>
                  <div className="ticket-batch__fields">
                    <Input label="Nome do lote" placeholder="Ex.: Primeiro lote" value={batch.name} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { name: event.target.value })} />
                    <Input label="Quantidade" type="number" min="1" step="1" inputMode="numeric" value={batch.quantity} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { quantity: event.target.value })} />
                    <Input label="Preço sem consumação" type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" value={batch.ticketPrice} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { ticketPrice: event.target.value })} />
                    <Input label="Preço com consumação" type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" value={batch.ticketPriceWithCredit} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { ticketPriceWithCredit: event.target.value })} />
                    <Input label="Crédito de consumação" type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" value={batch.consumptionCredit} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { consumptionCredit: event.target.value })} />
                    <DatePicker label="Início das vendas" value={batch.startsAtDate} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { startsAtDate: event.target.value })} />
                    <TimePicker label="Horário inicial" value={batch.startsAtTime} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { startsAtTime: event.target.value })} />
                    <DatePicker label="Fim das vendas" value={batch.endsAtDate} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { endsAtDate: event.target.value })} />
                    <TimePicker label="Horário final" value={batch.endsAtTime} disabled={disabled} onChange={(event) => updateBatch(ticketType.id, batch.id, { endsAtTime: event.target.value })} />
                  </div>
                </fieldset>
              ))}
            </div>

            <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={() => updateType(ticketType.id, { batches: [...ticketType.batches, newBatch()] })}>
              <span aria-hidden="true">＋</span> Adicionar lote
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
