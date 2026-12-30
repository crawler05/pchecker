import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AboutScreen } from '../screens/AboutScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { NavigationDrawer } from './NavigationDrawer';
import { NavigationDrawerProvider } from './NavigationDrawerContext';
import { PRIMARY_ROUTES } from './routes';
import type { PrimaryRoute } from './types';

export function PrimaryNavigation() {
  const [activeRoute, setActiveRoute] = useState<PrimaryRoute>('Home');
  const [drawerVisible, setDrawerVisible] = useState(false);
  const openDrawer = useCallback(() => setDrawerVisible(true), []);
  const closeDrawer = useCallback(() => setDrawerVisible(false), []);
  const selectRoute = useCallback((route: PrimaryRoute) => {
    setActiveRoute(route);
    setDrawerVisible(false);
  }, []);
  const screens: Record<PrimaryRoute, ReactNode> = {
    Home: <HomeScreen />,
    Calendar: <CalendarScreen />,
    Insights: <InsightsScreen />,
    Settings: <SettingsScreen />,
    About: <AboutScreen />,
  };

  return (
    <NavigationDrawerProvider openDrawer={openDrawer}>
      <View style={{ flex: 1 }}>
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
        <NavigationDrawer
          visible={drawerVisible}
          activeRoute={activeRoute}
          onClose={closeDrawer}
          onSelect={selectRoute}
        />
      </View>
    </NavigationDrawerProvider>
  );
}
