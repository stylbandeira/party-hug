import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ROUTES } from '@/app-support/navigation/routes';
import { ViewStateContent } from '@/components/feedback/view-state-content';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppCard } from '@/components/ui/app-card';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import { useHistoryViewModel } from '@/features/history/view-models/use-history-view-model';

function formatAmount(amountInCents: number) {
  return new Intl.NumberFormat('pt-BR', { currency: 'BRL', style: 'currency' }).format(
    amountInCents / 100,
  );
}

export function HistoryView() {
  const router = useRouter();
  const viewModel = useHistoryViewModel();

  return (
    <AuthenticatedScreen contentContainerStyle={styles.screen} subtitle="Suas movimentações">
      <View style={styles.content}>
        <SectionHeader description="Acompanhe seus consumos recentes." title="Histórico" />
        <ViewStateContent
          emptyDescription="Suas movimentações aparecerão aqui."
          emptyTitle="Nenhuma movimentação"
          error={viewModel.error}
          onRetry={viewModel.load}
          state={viewModel.state}>
          <View style={styles.list}>
            {viewModel.events.map((event) => (
              <Pressable
                accessibilityRole="button"
                key={event.id}
                onPress={() => router.navigate(ROUTES.historyDetails({ eventId: event.id }))}
                style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
                <AppCard padding="md" style={styles.card} variant="outlined">
                  <View style={styles.copy}>
                    <AppText variant="captionStrong">{event.description}</AppText>
                    <AppText color="muted" variant="caption">
                      {new Date(event.occurredAt).toLocaleDateString('pt-BR')}
                    </AppText>
                  </View>
                  <AppText variant="captionStrong">{formatAmount(event.amountInCents)}</AppText>
                </AppCard>
              </Pressable>
            ))}
          </View>
        </ViewStateContent>
      </View>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    justifyContent: 'space-between',
    width: '100%',
  },
  content: {
    flex: 1,
    gap: tokens.spacing.lg,
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.xl,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  item: {
    width: '100%',
  },
  list: {
    gap: tokens.spacing.md,
    width: '100%',
  },
  pressed: {
    opacity: tokens.opacity.pressed,
  },
  screen: {
    flexGrow: 1,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
  },
});
