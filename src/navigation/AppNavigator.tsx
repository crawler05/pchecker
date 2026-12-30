import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DailyLogScreen } from '../screens/DailyLogScreen';
import { useTheme } from '../theme/ThemeProvider';
import { PrimaryNavigation } from './PrimaryNavigation';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { tokens, mode } = useTheme();
  const baseTheme = mode === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer
      theme={{
        ...baseTheme,
        colors: {
          ...baseTheme.colors,
          primary: tokens.colors.primary,
          background: tokens.colors.background,
          card: tokens.colors.surface,
          text: tokens.colors.text,
          border: tokens.colors.border,
          notification: tokens.colors.danger,
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Primary" component={PrimaryNavigation} />
        <Stack.Screen
          name="DailyLog"
          component={DailyLogScreen}
          options={{
            presentation: 'modal',
            headerShown: true,
            title: 'Daily log',
            headerStyle: { backgroundColor: tokens.colors.surface },
            headerTintColor: tokens.colors.text,
            headerTitleStyle: { color: tokens.colors.text },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
