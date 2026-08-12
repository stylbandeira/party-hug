import type { ReactNode } from "react";
import { Button } from "./button";

type StateProps = { title: string; description?: string; icon?: ReactNode; actionLabel?: string; onAction?: () => void };
function State({ kind, title, description, icon, actionLabel, onAction }: StateProps & { kind: "empty" | "error" }) {
  return <div className="ui-state" data-kind={kind} role={kind === "error" ? "alert" : "status"}>{icon && <span className="ui-state__icon">{icon}</span>}<h3>{title}</h3>{description && <p>{description}</p>}{actionLabel && onAction && <Button variant={kind === "error" ? "danger" : "secondary"} onClick={onAction}>{actionLabel}</Button>}</div>;
}
export function EmptyState(props: StateProps) { return <State kind="empty" {...props} />; }
export function ErrorState(props: StateProps) { return <State kind="error" {...props} />; }
