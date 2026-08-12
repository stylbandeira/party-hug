"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button, DatePicker, Input, TimePicker } from "@/components/ui";
import { APP_ROUTES } from "@/routes/app-routes";
import { EventApiError, eventClient } from "@/services/events/event-client";

const schema = z.object({
  name: z.string().trim().min(2, "Informe o nome do evento.").max(255, "Use no máximo 255 caracteres."),
  date: z.string().min(1, "Informe a data do evento."),
  startTime: z.string().min(1, "Informe o horário inicial."),
  endTime: z.string().min(1, "Informe o horário final."),
  paymentMode: z.enum(["prepaid", "postpaid"]),
}).superRefine((data, context) => {
  if (data.startTime && data.endTime && data.endTime <= data.startTime) {
    context.addIssue({ code: "custom", path: ["endTime"], message: "O horário final deve ser posterior ao inicial." });
  }
});

type Fields = z.infer<typeof schema>;
const paymentModes = [
  { value: "prepaid", title: "Pagamento antecipado", description: "Cliente precisa possuir crédito para consumir." },
  { value: "postpaid", title: "Pagamento posterior", description: "Cliente pode consumir e pagar o saldo posteriormente." },
] as const;

export function CreateEventForm() {
  const router = useRouter();
  const { register, control, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", date: "", startTime: "", endTime: "", paymentMode: "prepaid" },
  });
  const paymentMode = useWatch({ control, name: "paymentMode" });

  const submit = async (fields: Fields) => {
    try {
      await eventClient.create({
        name: fields.name.trim(),
        date: fields.date,
        start_time: fields.startTime,
        end_time: fields.endTime,
        payment_mode: fields.paymentMode,
      });
      router.push(`${APP_ROUTES.adminEvents}?created=1`);
    } catch (error) {
      if (!(error instanceof EventApiError)) {
        setError("root", { message: "Não foi possível criar o evento. Tente novamente." });
        return;
      }
      const fieldMap = { name: "name", date: "date", start_time: "startTime", end_time: "endTime", payment_mode: "paymentMode" } as const;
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
        <DatePicker label="Data" error={errors.date?.message} {...register("date")} />
        <TimePicker label="Horário inicial" error={errors.startTime?.message} {...register("startTime")} />
        <TimePicker label="Horário final" error={errors.endTime?.message} {...register("endTime")} />
      </div>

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

      <div className="event-form__actions">
        <Button type="button" variant="ghost" onClick={() => router.push(APP_ROUTES.adminEvents)} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" loading={isSubmitting}>{isSubmitting ? "Criando evento…" : "Criar evento"}</Button>
      </div>
    </form>
  );
}
