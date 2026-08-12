export function Loading({ label = "Carregando…", size = "md" }: { label?: string; size?: "sm" | "md" | "lg" }) {
  return <div className="ui-loading" data-size={size} role="status"><span className="ui-spinner" aria-hidden="true" /><span>{label}</span></div>;
}
