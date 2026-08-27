import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Badge } from '@/components/ui/badge';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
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
  const status = statusPresentation[card.status];
  const availableWidth =
    layoutWidth ??
    Math.min(viewportWidth - tokens.spacing.md * 2, tokens.sizes.consumptionCard.maxWidth);
  const layout = getConsumptionCardLayout(availableWidth);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: tokens.colors.static.cardGradientMiddle },
        layout.compact && styles.cardCompact,
        selected && { borderColor: tokens.colors.static.cardSelectedBorder, borderWidth: 3 },
      ]}>
      <Image contentFit="contain" source={require('@/assets/logos/party-hug-icon-transparent.png')} style={styles.cardMark} />
      <View style={styles.details}>
        <View style={styles.identity}>
          <AppText color="onPrimary" variant="caption">Cliente</AppText>
          <AppText color="onPrimary" numberOfLines={layout.compact ? 1 : 2} variant="body">
            {card.customerName}
          </AppText>
        </View>

        <View style={styles.eventDetails}>
          <View style={styles.copyBlock}>
            <AppText color="onPrimary" variant="caption">Evento</AppText>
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
          <Badge icon={<View style={styles.activeDot} />} label={status.label} variant="active" />
          {selected && <Badge icon={<SymbolView name={{ android: 'check', ios: 'checkmark', web: 'check' }} size={15} tintColor={tokens.colors.dark.secondary} />} label="Selecionado" variant="selected" />}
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
    borderColor: tokens.colors.static.cardBorder,
    borderWidth: 1,
    ...tokens.shadows.card,
  },
  cardCompact: {
    padding: tokens.spacing.md,
  },
  activeDot: { backgroundColor: tokens.colors.dark.success, borderRadius: tokens.borderRadius.pill, height: 8, width: 8 },
  cardMark: { bottom: 12, height: 150, left: 18, opacity: 0.12, position: 'absolute', width: 150 },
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
