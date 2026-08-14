import { Image, type ImageProps } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { theme as tokens } from '@/core/theme/theme';
import { useTheme } from '@/core/theme/use-theme';

type AppAvatarProps = {
  accessibilityLabel?: string;
  initials?: string;
  name: string;
  size?: keyof typeof tokens.sizes.avatar;
  source?: ImageProps['source'];
};

export function AppAvatar({
  accessibilityLabel,
  initials: providedInitials,
  name,
  size = 'md',
  source,
}: AppAvatarProps) {
  const colors = useTheme();
  const dimension = tokens.sizes.avatar[size];
  const fallbackInitials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const initials = providedInitials ?? fallbackInitials;
  const sharedStyle = [styles.avatar, { height: dimension, width: dimension }];

  if (source) {
    return (
      <Image
        accessibilityLabel={accessibilityLabel ?? name}
        contentFit="cover"
        source={source}
        style={sharedStyle}
      />
    );
  }

  return (
    <View
      accessibilityLabel={accessibilityLabel ?? name}
      style={[sharedStyle, { backgroundColor: colors.surfaceSelected }]}>
      <AppText variant="captionStrong">{initials}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    borderRadius: tokens.borderRadius.pill,
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
