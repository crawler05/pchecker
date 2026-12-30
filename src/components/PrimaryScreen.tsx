import { View } from 'react-native';
import type { PropsWithChildren } from 'react';
import { useTheme } from '../theme/ThemeProvider';
import { MenuButton } from './MenuButton';
import { AppText, Screen } from './ui';

export function PrimaryScreen({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  const { tokens } = useTheme();

  return (
    <Screen>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: tokens.spacing.md,
        }}
      >
        <MenuButton />
        <AppText
          variant="display"
          accessibilityRole="header"
          accessibilityLabel={title}
          style={{ flexShrink: 1 }}
        >
          {title}
        </AppText>
      </View>
      {children}
    </Screen>
  );
}
