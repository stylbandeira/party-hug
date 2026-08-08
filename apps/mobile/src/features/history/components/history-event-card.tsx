import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/app-card';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { formatBRL } from '@/core/formatting/currency';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import type { ConsumptionEvent } from '@/features/history/models/consumption-event';

type HistoryEventCardProps = {
  event: ConsumptionEvent;
  onPress: () => void;
};

const statusPresentation = {
  closed: { label: 'Encerrado', variant: 'neutral' },
  open: { label: 'Em aberto', variant: 'success' },
} as const;

export function HistoryEventCard({ event, onPress }: HistoryEventCardProps) {
  const colors = useTheme();
  const status = statusPresentation[event.status];

  return (
    <Pressable
      accessibilityHint="Abre os detalhes do evento"
      accessibilityLabel={`${event.eventName}, ${event.venueName}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      <AppCard padding="md" style={styles.card} variant="outlined">
        <View style={styles.content}>
          <View style={styles.heading}>
            <View style={styles.titleContainer}>
              <AppText variant="captionStrong">{event.eventName}</AppText>
              <AppText color="muted" variant="caption">
                {event.venueName}
              </AppText>
            </View>
            <Badge label={status.label} variant={status.variant} />
          </View>

          <AppText color="muted" variant="caption">
            {new Date(event.date).toLocaleDateString('pt-BR')}
          </AppText>

          <View style={styles.amounts}>
            <View style={styles.amount}>
              <AppText color="muted" variant="caption">
                Consumido
              </AppText>
              <AppText variant="captionStrong">{formatBRL(event.consumedAmount)}</AppText>
            </View>
            <View style={styles.amount}>
              <AppText color="muted" variant="caption">
                Pago
              </AppText>
              <AppText variant="captionStrong">{formatBRL(event.amountPaid)}</AppText>
            </View>
          </View>
        </View>

        <SymbolView
          name={{ android: 'chevron_right', ios: 'chevron.right', web: 'chevron_right' }}
          size={tokens.sizes.iconSmall}
          tintColor={colors.muted}
          weight="bold"
        />
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  amount: {
    gap: tokens.spacing.xs,
  },
  amounts: {
    flexDirection: 'row',
    gap: tokens.spacing.lg,
  },
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    width: '100%',
  },
  content: {
    flex: 1,
    gap: tokens.spacing.sm,
    minWidth: 0,
  },
  heading: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'space-between',
  },
  pressable: {
    width: '100%',
  },
  pressed: {
    opacity: tokens.opacity.pressed,
  },
  titleContainer: {
    flex: 1,
    minWidth: 0,
  },
});
