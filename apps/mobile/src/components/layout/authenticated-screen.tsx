import type { PropsWithChildren, ReactNode } from 'react';
import { useState } from 'react';
import type { ScrollViewProps } from 'react-native';

import { ScrollableScreen } from '@/components/layout/scrollable-screen';
import { AppHeader } from '@/components/navigation/app-header';
import { SideMenu } from '@/components/navigation/side-menu';

type AuthenticatedScreenProps = PropsWithChildren<{
  contentContainerStyle?: ScrollViewProps['contentContainerStyle'];
  headerAction?: ReactNode;
  subtitle?: string;
}>;

export function AuthenticatedScreen({
  children,
  contentContainerStyle,
  headerAction,
  subtitle,
}: AuthenticatedScreenProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  return (
    <ScrollableScreen contentContainerStyle={contentContainerStyle} padded={false}>
      <AppHeader
        action={headerAction}
        onMenuPress={() => setIsMenuVisible(true)}
        subtitle={subtitle}
        title="Party Hug"
      />
      <SideMenu onClose={() => setIsMenuVisible(false)} visible={isMenuVisible} />
      {children}
    </ScrollableScreen>
  );
}
