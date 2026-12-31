import { View } from 'react-native';
import type { PropsWithChildren } from 'react';
import { useTheme } from '../theme/ThemeProvider';
import { AppText, Screen } from './ui';

export function PrimaryScreen({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  const { tokens } = useTheme();

  return (
    <Screen contentContainerStyle={{ paddingBottom: 120 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: tokens.spacing.md,
        }}
      >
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
