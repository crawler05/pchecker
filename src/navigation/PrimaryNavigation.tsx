import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AboutScreen } from '../screens/AboutScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useTheme } from '../theme/ThemeProvider';
import { BottomNavigation } from './BottomNavigation';
import { PRIMARY_ROUTES } from './routes';
import type { PrimaryRoute } from './types';

export function PrimaryNavigation() {
  const { tokens } = useTheme();
  const [activeRoute, setActiveRoute] = useState<PrimaryRoute>('Home');
  const selectRoute = useCallback((route: PrimaryRoute) => {
    setActiveRoute(route);
  }, []);
  const screens: Record<PrimaryRoute, ReactNode> = {
    Home: <HomeScreen onOpenSettings={() => setActiveRoute('Settings')} />,
    Calendar: <CalendarScreen />,
    Insights: <InsightsScreen />,
    Settings: <SettingsScreen onOpenAbout={() => setActiveRoute('About')} />,
    About: <AboutScreen />,
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.colors.background }}>
      {PRIMARY_ROUTES.map(({ key }) => (
        <View
          key={key}
          style={{
            flex: 1,
            display: activeRoute === key ? 'flex' : 'none',
          }}
          accessibilityElementsHidden={activeRoute !== key}
          importantForAccessibility={
            activeRoute === key ? 'auto' : 'no-hide-descendants'
          }
        >
          {screens[key]}
        </View>
      ))}
      <BottomNavigation activeRoute={activeRoute} onSelect={selectRoute} />
    </View>
  );
}
