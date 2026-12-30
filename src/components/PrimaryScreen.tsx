import { View } from 'react-native';
import type { PropsWithChildren } from 'react';
import { useNavigationDrawer } from '../navigation/NavigationDrawerContext';
import { useTheme } from '../theme/ThemeProvider';
import { AppText, Button, Screen } from './ui';

export function PrimaryScreen({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  const { tokens } = useTheme();
  const { openDrawer } = useNavigationDrawer();

  return (
    <Screen>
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
        <Button
          title="Menu"
          variant="secondary"
          accessibilityLabel="Open navigation menu"
          onPress={openDrawer}
        />
      </View>
      {children}
    </Screen>
  );
}
