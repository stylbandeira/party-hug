"use client";

import { Button } from "./button";
import { Modal } from "./modal";

export type ConfirmDialogProps = { open: boolean; title: string; description: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean; loading?: boolean; onConfirm: () => void; onClose: () => void };
export function ConfirmDialog({ open, title, description, confirmLabel = "Confirmar", cancelLabel = "Cancelar", danger = false, loading = false, onConfirm, onClose }: ConfirmDialogProps) {
  return <Modal open={open} title={title} description={description} onClose={onClose} footer={<><Button variant="ghost" onClick={onClose} disabled={loading}>{cancelLabel}</Button><Button variant={danger ? "danger" : "primary"} onClick={onConfirm} loading={loading}>{confirmLabel}</Button></>}><p className="ui-confirm-copy">Essa ação deve ser confirmada para continuar.</p></Modal>;
}
