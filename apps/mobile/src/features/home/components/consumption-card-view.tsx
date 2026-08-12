import { StyleSheet, useWindowDimensions, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Badge } from '@/components/ui/badge';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';
import type { ConsumptionCard } from '@/features/home/models/consumption-card';

type ConsumptionCardViewProps = {
  card: ConsumptionCard;
  layoutWidth?: number;
  selected?: boolean;
};

const statusPresentation = {
  active: { label: 'Ativo', variant: 'success' as const },
  blocked: { label: 'Bloqueado', variant: 'warning' as const },
  closed: { label: 'Encerrado', variant: 'neutral' as const },
};

export function ConsumptionCardView({
  card,
  layoutWidth,
  selected = false,
}: ConsumptionCardViewProps) {
  const { width: viewportWidth } = useWindowDimensions();
  const colors = useTheme();
  const status = statusPresentation[card.status];
  const availableWidth =
    layoutWidth ??
    Math.min(viewportWidth - tokens.spacing.md * 2, tokens.sizes.consumptionCard.maxWidth);
  const layout = getConsumptionCardLayout(availableWidth);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.primary },
        layout.compact && styles.cardCompact,
        selected && { borderColor: colors.warning, borderWidth: tokens.sizes.borderWidth * 3 },
      ]}>
      <View style={styles.details}>
        <View style={styles.identity}>
          <AppText color="onPrimary" variant="caption">Cliente</AppText>
          <AppText color="onPrimary" numberOfLines={layout.compact ? 1 : 2} variant="body">
            {card.customerName}
          </AppText>
        </View>

        <View style={styles.eventDetails}>
          <View style={styles.copyBlock}>
            <AppText color="onPrimary" variant="caption">Balada</AppText>
            <AppText color="onPrimary" numberOfLines={layout.compact ? 1 : 2} variant="captionStrong">
              {card.venueName}
            </AppText>
          </View>
          <View style={styles.copyBlock}>
            <AppText color="onPrimary" variant="caption">Evento</AppText>
            <AppText color="onPrimary" numberOfLines={layout.compact ? 1 : 2} variant="captionStrong">
              {card.eventName ?? 'Evento não informado'}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.sideRail}>
        <View style={styles.badges}>
          <Badge label={status.label} variant={status.variant} />
          {selected && <Badge label="Selecionado" variant="warning" />}
        </View>
        <View
          accessibilityLabel="QR Code do cartão"
          accessibilityRole="image"
          style={styles.qrCode}>
          <QRCode
            backgroundColor={tokens.colors.static.qrBackground}
            color={tokens.colors.static.qrForeground}
            ecl="M"
            quietZone={tokens.spacing.xxs}
            size={layout.qrCodeSize}
            value={card.qrCodeValue}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badges: {
    alignItems: 'flex-end',
    gap: tokens.spacing.xs,
  },
  card: {
    alignSelf: 'center',
    aspectRatio: tokens.sizes.consumptionCard.aspectRatio,
    borderRadius: tokens.borderRadius.lg,
    flexDirection: 'row',
    gap: tokens.spacing.md,
    justifyContent: 'space-between',
    maxWidth: tokens.sizes.consumptionCard.maxWidth,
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
  identity: {
    gap: tokens.spacing.xxs,
  },
  qrCode: {
    alignSelf: 'flex-end',
    backgroundColor: tokens.colors.static.qrBackground,
    borderRadius: tokens.borderRadius.sm,
    padding: tokens.spacing.xxs,
  },
  sideRail: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
});

export function getConsumptionCardLayout(cardWidth: number) {
  const qrCodeSize = Math.round(
    Math.min(
      tokens.sizes.consumptionCard.qrCodeMax,
      Math.max(tokens.sizes.consumptionCard.qrCodeMin, cardWidth * 0.2),
    ),
  );

  return {
    compact: cardWidth <= tokens.breakpoints.compact,
    qrCodeSize,
  };
}
