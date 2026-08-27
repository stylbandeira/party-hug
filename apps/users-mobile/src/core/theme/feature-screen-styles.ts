import { StyleSheet } from 'react-native';

import { theme as tokens } from '@/core/theme/theme';

export const featureScreenStyles = StyleSheet.create({
  content: {
    backgroundColor: '#090817',
    flex: 1,
    gap: tokens.spacing.lg,
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.xl,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: tokens.sizes.bottomTabInset + tokens.spacing.lg,
  },
});
