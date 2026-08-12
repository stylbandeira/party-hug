import { Card } from "@/components/ui";
import type { ReactNode } from "react";

export function EventKpiCard({ label, value, icon, emphasis = false }: { label: string; value: string; icon: ReactNode; emphasis?: boolean }) {
  return <Card className="event-kpi-card" data-emphasis={emphasis}>
    <span className="event-kpi-card__icon" aria-hidden="true">{icon}</span>
    <span className="event-kpi-card__label">{label}</span>
    <strong>{value}</strong>
  </Card>;
}
