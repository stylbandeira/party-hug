export function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function fieldIds(id: string | undefined, name: string | undefined) {
  const base = id ?? name ?? "field";
  return { id: base, helperId: `${base}-helper`, errorId: `${base}-error` };
}
