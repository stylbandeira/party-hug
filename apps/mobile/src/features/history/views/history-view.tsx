import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ROUTES } from '@/app-support/navigation/routes';
import { ViewStateContent } from '@/components/feedback/view-state-content';
import { AuthenticatedScreen } from '@/components/layout/authenticated-screen';
import { SectionHeader } from '@/components/layout/section-header';
import { SearchInput } from '@/components/ui/search-input';
import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import { HistoryEventCard } from '@/features/history/components/history-event-card';
import { useHistoryViewModel } from '@/features/history/view-models/use-history-view-model';

export function HistoryView() {
  const router = useRouter();
  const viewModel = useHistoryViewModel();

  return (
    <AuthenticatedScreen contentContainerStyle={styles.screen} subtitle="Suas movimentações">
      <View style={styles.content}>
        <SectionHeader description="Acompanhe seus consumos recentes." title="Histórico" />
        <SearchInput
          accessibilityLabel="Pesquisar histórico"
          onClear={viewModel.clearSearch}
          onChangeText={viewModel.setSearchQuery}
          placeholder="Pesquise por evento, local, item ou data"
          value={viewModel.searchQuery}
        />
        <ViewStateContent
          emptyDescription="Suas movimentações aparecerão aqui."
          emptyTitle="Nenhuma movimentação"
          error={viewModel.error}
          onRetry={viewModel.load}
          state={viewModel.state}>
          {!viewModel.hasNoSearchResults ? (
            <View style={styles.list}>
              {viewModel.eventGroups.map((group) => (
                <View key={group.date} style={styles.group}>
                  <AppText color="muted" variant="captionStrong">
                    {group.label}
                  </AppText>
                  {group.events.map((event) => (
                    <HistoryEventCard
                      event={event}
                      key={event.id}
                      onPress={() => router.navigate(ROUTES.historyDetails({ eventId: event.id }))}
                    />
                  ))}
                </View>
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
  content: {
    flex: 1,
    gap: tokens.spacing.lg,
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.xl,
  },
  group: {
    gap: tokens.spacing.sm,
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
  screen: {
    flexGrow: 1,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
  },
});
