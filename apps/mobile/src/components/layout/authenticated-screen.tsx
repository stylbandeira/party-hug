import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import type { ScrollViewProps } from 'react-native';

import { ScrollableScreen } from '@/components/layout/scrollable-screen';
import { AppHeader } from '@/components/navigation/app-header';
import { NavigationBackButton } from '@/components/navigation/navigation-back-button';
import { SideMenu } from '@/components/navigation/side-menu';

type AuthenticatedScreenProps = PropsWithChildren<{
  contentContainerStyle?: ScrollViewProps['contentContainerStyle'];
  navigationLevel?: 'detail' | 'main';
  subtitle?: string;
}>;

export function AuthenticatedScreen({
  children,
  contentContainerStyle,
  navigationLevel = 'main',
  subtitle,
}: AuthenticatedScreenProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  return (
    <ScrollableScreen contentContainerStyle={contentContainerStyle} padded={false}>
      <AppHeader
        action={navigationLevel === 'detail' ? <NavigationBackButton /> : undefined}
        onMenuPress={() => setIsMenuVisible(true)}
        subtitle={subtitle}
        title="Party Hug"
      />
      <SideMenu onClose={() => setIsMenuVisible(false)} visible={isMenuVisible} />
      {children}
    </ScrollableScreen>
  );
}
