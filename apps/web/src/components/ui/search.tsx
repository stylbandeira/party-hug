import type { InputHTMLAttributes } from "react";
import { Input } from "./input";

export type SearchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label?: string; onClear?: () => void };
export function Search({ label = "Pesquisar", value, onClear, ...props }: SearchProps) {
  return <Input type="search" label={label} value={value} leading={<span aria-hidden="true">⌕</span>} trailing={onClear && value ? <button className="ui-search__clear" type="button" aria-label="Limpar pesquisa" onClick={onClear}>×</button> : undefined} {...props} />;
}
