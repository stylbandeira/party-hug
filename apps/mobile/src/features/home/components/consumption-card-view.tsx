import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Badge } from '@/components/ui/badge';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';

type ConsumptionCardViewProps = {
  card: ConsumptionCard;
  compact?: boolean;
  selected?: boolean;
};

const statusPresentation = {
  active: { label: 'Ativo', variant: 'success' as const },
  closed: { label: 'Encerrado', variant: 'neutral' as const },
};

export function ConsumptionCardView({
  card,
  compact = false,
  selected = false,
}: ConsumptionCardViewProps) {
  const colors = useTheme();
  const status = statusPresentation[card.status];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.primary },
        compact && styles.cardCompact,
        selected && { borderColor: colors.warning, borderWidth: tokens.sizes.borderWidth * 3 },
      ]}>
      <View style={styles.details}>
        <View style={styles.header}>
          <Badge label={status.label} variant={status.variant} />
          {selected && <Badge label="Selecionado" variant="warning" />}
        </View>

        <View style={styles.identity}>
          <AppText color="onPrimary" variant="caption">Cliente</AppText>
          <AppText color="onPrimary" numberOfLines={2} variant="body">
            {card.customerName}
          </AppText>
        </View>

        <View style={styles.eventDetails}>
          <View style={styles.copyBlock}>
            <AppText color="onPrimary" variant="caption">Balada</AppText>
            <AppText color="onPrimary" numberOfLines={2} variant="captionStrong">
              {card.venueName}
            </AppText>
          </View>
          <View style={styles.copyBlock}>
            <AppText color="onPrimary" variant="caption">Evento</AppText>
            <AppText color="onPrimary" numberOfLines={2} variant="captionStrong">
              {card.eventName ?? 'Evento não informado'}
            </AppText>
          </View>
        </View>
      </View>

      <View
        accessibilityLabel="QR Code do cartão"
        accessibilityRole="image"
        style={styles.qrCode}>
        <QRCode
          backgroundColor={tokens.colors.static.qrBackground}
          color={tokens.colors.static.qrForeground}
          ecl="M"
          quietZone={tokens.spacing.xs}
          size={tokens.sizes.qrCode}
          value={card.qrCodeValue}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: tokens.borderRadius.lg,
    flexDirection: 'row',
    gap: tokens.spacing.md,
    justifyContent: 'space-between',
    minHeight: tokens.sizes.consumptionCardMinHeight,
    overflow: 'hidden',
    padding: tokens.spacing.lg,
    width: '100%',
    ...tokens.shadows.card,
  },
  cardCompact: {
    padding: tokens.spacing.md,
  },
  copyBlock: {
    flex: 1,
    gap: tokens.spacing.xxs,
    minWidth: 0,
  },
  details: {
    flex: 1,
    gap: tokens.spacing.md,
    justifyContent: 'space-between',
    minWidth: 0,
  },
  eventDetails: {
    gap: tokens.spacing.sm,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.xs,
  },
  identity: {
    gap: tokens.spacing.xxs,
  },
  qrCode: {
    alignSelf: 'center',
    backgroundColor: tokens.colors.static.qrBackground,
    borderRadius: tokens.borderRadius.sm,
    padding: tokens.spacing.xs,
  },
});
