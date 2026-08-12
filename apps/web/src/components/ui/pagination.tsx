import { Button } from "./button";

export type PaginationProps = { page: number; totalPages: number; onPageChange: (page: number) => void; siblingCount?: number };
export function Pagination({ page, totalPages, onPageChange, siblingCount = 1 }: PaginationProps) {
  if (totalPages <= 1) return null;
  const start = Math.max(1, page - siblingCount);
  const end = Math.min(totalPages, page + siblingCount);
  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  return <nav className="ui-pagination" aria-label="Paginação"><Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Anterior</Button>{start > 1 && <span aria-hidden="true">…</span>}{pages.map((item) => <Button key={item} variant={item === page ? "primary" : "ghost"} size="sm" aria-current={item === page ? "page" : undefined} aria-label={`Página ${item}`} onClick={() => onPageChange(item)}>{item}</Button>)}{end < totalPages && <span aria-hidden="true">…</span>}<Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Próxima</Button></nav>;
}
