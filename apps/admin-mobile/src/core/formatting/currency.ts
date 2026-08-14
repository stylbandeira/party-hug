const brlFormatter = new Intl.NumberFormat('pt-BR', {
  currency: 'BRL',
  minimumFractionDigits: 2,
  style: 'currency',
});

export function formatBRL(value: number) {
  return brlFormatter.format(Math.max(value, 0));
}

export function formatBRLFromCents(valueInCents: number) {
  return formatBRL(valueInCents / 100);
}
