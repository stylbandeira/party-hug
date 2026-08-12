import type { ReactNode } from "react";

export type TableColumn<T> = { key: string; header: ReactNode; render: (row: T) => ReactNode; align?: "left" | "center" | "right" };
export type TableProps<T> = { columns: readonly TableColumn<T>[]; rows: readonly T[]; rowKey: (row: T) => string | number; caption?: string; emptyContent?: ReactNode };
export function Table<T>({ columns, rows, rowKey, caption, emptyContent = "Nenhum registro encontrado." }: TableProps<T>) {
  return <div className="ui-table-wrap"><table className="ui-table">{caption && <caption>{caption}</caption>}<thead><tr>{columns.map((column) => <th key={column.key} scope="col" data-align={column.align ?? "left"}>{column.header}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row) => <tr key={rowKey(row)}>{columns.map((column) => <td key={column.key} data-align={column.align ?? "left"}>{column.render(row)}</td>)}</tr>) : <tr><td className="ui-table__empty" colSpan={columns.length}>{emptyContent}</td></tr>}</tbody></table></div>;
}
