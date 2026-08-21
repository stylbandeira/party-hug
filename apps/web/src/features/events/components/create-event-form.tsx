"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button, DatePicker, Input, TimePicker } from "@/components/ui";
import { APP_ROUTES } from "@/routes/app-routes";
import { EventApiError, eventClient } from "@/services/events/event-client";
import { TicketConfiguration, type TicketTypeDraft } from "./ticket-configuration";
import { EventImagePicker } from "./event-image-picker";

const schema = z.object({
  name: z.string().trim().min(2, "Informe o nome do evento.").max(255, "Use no máximo 255 caracteres."),
  date: z.string().min(1, "Informe a data inicial."),
  endDate: z.string().min(1, "Informe a data final."),
  startTime: z.string().min(1, "Informe o horário inicial."),
  endTime: z.string().min(1, "Informe o horário final."),
  paymentMode: z.enum(["prepaid", "postpaid"]),
}).superRefine((data, context) => {
  if (data.date && data.endDate && data.endDate < data.date) {
    context.addIssue({ code: "custom", path: ["endDate"], message: "A data final não pode ser anterior à inicial." });
  }
  if (data.date && data.endDate && data.startTime && data.endTime && `${data.endDate}T${data.endTime}` <= `${data.date}T${data.startTime}`) {
    context.addIssue({ code: "custom", path: ["endTime"], message: "O término deve ser posterior ao início." });
  }
});

type Fields = z.infer<typeof schema>;
const paymentModes = [
  { value: "prepaid", title: "Pagamento antecipado", description: "Cliente precisa possuir crédito para consumir." },
  { value: "postpaid", title: "Pagamento posterior", description: "Cliente pode consumir e pagar o saldo posteriormente." },
] as const;

export function CreateEventForm() {
  const router = useRouter();
  const [ticketTypes, setTicketTypes] = useState<TicketTypeDraft[]>([]);
  const [image, setImage] = useState<File>();
  const [coverImage, setCoverImage] = useState<File>();
  const { register, control, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", date: "", endDate: "", startTime: "", endTime: "", paymentMode: "prepaid" },
  });
  const paymentMode = useWatch({ control, name: "paymentMode" });

  const submit = async (fields: Fields) => {
    if (ticketTypes.length === 0 || ticketTypes.every((ticketType) => ticketType.batches.length === 0)) {
      setError("root", { message: "Adicione pelo menos um tipo de ingresso e um lote antes de criar o evento." });
      return;
    }
    try {
      await eventClient.create({
        name: fields.name.trim(),
        date: fields.date,
        end_date: fields.endDate,
        start_time: fields.startTime,
        end_time: fields.endTime,
        payment_mode: fields.paymentMode,
        image,
        cover_image: coverImage,
        ticket_types: JSON.stringify(ticketTypes),
      });
      router.replace(APP_ROUTES.admin);
    } catch (error) {
      if (!(error instanceof EventApiError)) {
        setError("root", { message: "Não foi possível criar o evento. Tente novamente." });
        return;
      }
      const fieldMap = { name: "name", date: "date", end_date: "endDate", start_time: "startTime", end_time: "endTime", payment_mode: "paymentMode" } as const;
      let mapped = false;
      for (const [apiField, messages] of Object.entries(error.errors ?? {})) {
        const field = fieldMap[apiField as keyof typeof fieldMap];
        if (field && messages[0]) {
          setError(field, { type: "server", message: messages[0] });
          mapped = true;
        }
      }
      if (!mapped) setError("root", { message: error.message });
    }
  };

  return (
    <form className="event-form" onSubmit={handleSubmit(submit)} noValidate>
      {errors.root && <div className="form-alert" role="alert"><strong>Não foi possível criar o evento</strong><span>{errors.root.message}</span></div>}
      <div className="event-form__fields">
        <Input label="Nome do evento" placeholder="Ex.: Festival Party Hug" autoComplete="off" error={errors.name?.message} {...register("name")} />
        <DatePicker label="Data inicial" error={errors.date?.message} {...register("date")} />
        <TimePicker label="Horário inicial" error={errors.startTime?.message} {...register("startTime")} />
        <DatePicker label="Data final" error={errors.endDate?.message} {...register("endDate")} />
        <TimePicker label="Horário final" error={errors.endTime?.message} {...register("endTime")} />
      </div>

      <section className="event-media-fields" aria-labelledby="event-media-title">
        <div className="event-media-fields__heading"><h2 id="event-media-title">Imagens do evento</h2><p>PNG, JPEG ou SVG, com no máximo 10 MB por imagem.</p></div>
        <div className="event-media-fields__grid">
          <EventImagePicker label="Imagem padrão (1:1)" description="Exibida nos cards do evento." aspect={1} outputWidth={800} onChange={setImage} disabled={isSubmitting} />
          <EventImagePicker label="Imagem de capa (16:9)" description="Exibida nos detalhes do evento." aspect={16 / 9} outputWidth={1600} onChange={setCoverImage} disabled={isSubmitting} />
        </div>
      </section>

      <fieldset className="event-payment">
        <legend>Modalidade de consumo</legend>
        <div className="event-payment__options">
          {paymentModes.map((mode) => (
            <label key={mode.value} className="event-payment__option" data-selected={paymentMode === mode.value}>
              <input type="radio" value={mode.value} {...register("paymentMode")} onChange={() => setValue("paymentMode", mode.value, { shouldValidate: true })} />
              <span className="event-payment__indicator" aria-hidden="true" />
              <span><strong>{mode.title}</strong><small>{mode.description}</small></span>
            </label>
          ))}
        </div>
        {errors.paymentMode && <span className="ui-field__error">{errors.paymentMode.message}</span>}
      </fieldset>

      <TicketConfiguration value={ticketTypes} onChange={setTicketTypes} disabled={isSubmitting} />

      <div className="event-form__actions">
        <Button type="button" variant="ghost" onClick={() => router.push(APP_ROUTES.adminEvents)} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" loading={isSubmitting}>{isSubmitting ? "Criando evento…" : "Criar evento"}</Button>
      </div>
    </form>
  );
}
