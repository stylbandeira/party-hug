import { Badge } from '@/components/ui/badge';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';

type ConsumptionEventStatusBadgeProps = {
  status: ConsumptionEvent['status'];
};

const statusPresentation = {
  closed: { label: 'Encerrado', variant: 'neutral' },
  open: { label: 'Em aberto', variant: 'success' },
} as const;

export function ConsumptionEventStatusBadge({ status }: ConsumptionEventStatusBadgeProps) {
  const presentation = statusPresentation[status];

  return <Badge label={presentation.label} variant={presentation.variant} />;
}
