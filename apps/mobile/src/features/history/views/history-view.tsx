import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ROUTES } from '@/app-support/navigation/routes';
import { ViewStateContent } from '@/components/feedback/view-state-content';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { AppCard } from '@/components/ui/app-card';
import { AppInput } from '@/components/ui/app-input';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import { formatBRL } from '@/core/formatting/currency';
import { useHistoryViewModel } from '@/features/history/view-models/use-history-view-model';

export function HistoryView() {
  const router = useRouter();
  const viewModel = useHistoryViewModel();

  return (
    <AuthenticatedScreen contentContainerStyle={styles.screen} subtitle="Suas movimentações">
      <View style={styles.content}>
        <SectionHeader description="Acompanhe seus consumos recentes." title="Histórico" />
        <AppInput
          accessibilityLabel="Pesquisar histórico"
          onChangeText={viewModel.setSearchQuery}
          placeholder="Pesquise por evento, local ou item"
          returnKeyType="search"
          value={viewModel.searchQuery}
        />
        <ViewStateContent
          emptyDescription="Suas movimentações aparecerão aqui."
          emptyTitle="Nenhuma movimentação"
          error={viewModel.error}
          onRetry={viewModel.load}
          state={viewModel.state}>
          {viewModel.events.length > 0 ? (
            <View style={styles.list}>
              {viewModel.events.map((event) => (
              <Pressable
                accessibilityRole="button"
                key={event.id}
                onPress={() => router.navigate(ROUTES.historyDetails({ eventId: event.id }))}
                style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
                <AppCard padding="md" style={styles.card} variant="outlined">
                  <View style={styles.copy}>
                    <AppText variant="captionStrong">{event.eventName}</AppText>
                    <AppText color="muted" variant="caption">
                      {event.venueName} · {new Date(event.date).toLocaleDateString('pt-BR')}
                    </AppText>
                  </View>
                  <AppText variant="captionStrong">{formatBRL(event.consumedAmount)}</AppText>
                </AppCard>
              </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.noResults}>
              <AppText color="muted">Nenhum consumo corresponde à pesquisa.</AppText>
            </View>
          )}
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
  noResults: {
    alignItems: 'center',
    paddingVertical: tokens.spacing.xl,
  },
  pressed: {
    opacity: tokens.opacity.pressed,
  },
  screen: {
    flexGrow: 1,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
  },
});
