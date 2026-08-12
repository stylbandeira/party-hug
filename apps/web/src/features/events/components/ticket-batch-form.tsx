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

type EditableBatchField = Exclude<keyof TicketBatchDraft, "id">;

export type TicketBatchFormErrors = Partial<Record<EditableBatchField, string>>;

type TicketBatchFormProps = {
  value: TicketBatchDraft;
  onChange: (value: TicketBatchDraft) => void;
  onRemove?: () => void;
  title?: string;
  disabled?: boolean;
  errors?: TicketBatchFormErrors;
};

export function TicketBatchForm({ value, onChange, onRemove, title = "Lote", disabled = false, errors = {} }: TicketBatchFormProps) {
  const update = (field: EditableBatchField, fieldValue: string) => onChange({ ...value, [field]: fieldValue });

  return (
    <fieldset className="ticket-batch" disabled={disabled}>
      <legend>{title}</legend>
      {onRemove && <Button className="ticket-batch__remove" type="button" variant="ghost" size="sm" onClick={onRemove}>Remover lote</Button>}

      <div className="ticket-batch__fields">
        <Input label="Nome do lote" placeholder="Ex.: Primeiro lote" required value={value.name} error={errors.name} onChange={(event) => update("name", event.target.value)} />
        <Input label="Quantidade" helperText="Opcional para lotes sem limite." type="number" min="1" step="1" inputMode="numeric" value={value.quantity} error={errors.quantity} onChange={(event) => update("quantity", event.target.value)} />
        <Input label="Valor sem consumação" leading="R$" required type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" value={value.ticketPrice} error={errors.ticketPrice} onChange={(event) => update("ticketPrice", event.target.value)} />
        <Input label="Valor com consumação" leading="R$" required type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" value={value.ticketPriceWithCredit} error={errors.ticketPriceWithCredit} onChange={(event) => update("ticketPriceWithCredit", event.target.value)} />
        <Input label="Crédito de consumação" leading="R$" required type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" value={value.consumptionCredit} error={errors.consumptionCredit} onChange={(event) => update("consumptionCredit", event.target.value)} />
      </div>

      <div className="ticket-batch__period" role="group" aria-label="Período de validade do lote">
        <h4>Período de validade</h4>
        <div className="ticket-batch__period-fields">
          <DatePicker label="Data inicial" required value={value.startsAtDate} error={errors.startsAtDate} onChange={(event) => update("startsAtDate", event.target.value)} />
          <TimePicker label="Horário inicial" required value={value.startsAtTime} error={errors.startsAtTime} onChange={(event) => update("startsAtTime", event.target.value)} />
          <DatePicker label="Data final" required value={value.endsAtDate} error={errors.endsAtDate} onChange={(event) => update("endsAtDate", event.target.value)} />
          <TimePicker label="Horário final" required value={value.endsAtTime} error={errors.endsAtTime} onChange={(event) => update("endsAtTime", event.target.value)} />
        </div>
      </div>
    </fieldset>
  );
}
