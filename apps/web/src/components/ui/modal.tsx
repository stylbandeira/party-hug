"use client";

import { useEffect, useId } from "react";
import { Button } from "./button";

export type ModalProps = { open: boolean; title: string; description?: string; children: React.ReactNode; footer?: React.ReactNode; onClose: () => void; closeLabel?: string };

export function Modal({ open, title, description, children, footer, onClose, closeLabel = "Fechar" }: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose, open]);
  if (!open) return null;
  return (
    <div className="ui-modal" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className="ui-modal__panel" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}>
        <header className="ui-modal__header"><div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div><Button variant="ghost" size="sm" aria-label={closeLabel} onClick={onClose}>×</Button></header>
        <div className="ui-modal__body">{children}</div>
        {footer && <footer className="ui-modal__footer">{footer}</footer>}
      </section>
    </div>
  );
}
