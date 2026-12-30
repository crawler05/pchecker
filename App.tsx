import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { LoadingScreen } from './src/screens/LoadingScreen';
import { AppLockGate } from './src/security/AppLockGate';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import {
  CycleStoreProvider,
  useCycleStoreContext,
} from './src/state/CycleStoreProvider';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';

function ThemedContent({
  isLoading,
  onboardingCompleted,
}: {
  isLoading: boolean;
  onboardingCompleted: boolean;
}) {
  const { tokens, mode } = useTheme();
  return (
    <>
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={tokens.colors.background}
      />
      {isLoading ? (
        <LoadingScreen />
      ) : onboardingCompleted ? (
        <AppNavigator />
      ) : (
        <OnboardingScreen />
      )}
    </>
  );
}

function AppContent() {
  const { settings, isLoading } = useCycleStoreContext();
  return (
    <ThemeProvider mode={settings.themeMode}>
      <AppLockGate>
        <ThemedContent
          isLoading={isLoading}
          onboardingCompleted={settings.onboardingCompleted}
        />
      </AppLockGate>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <CycleStoreProvider>
        <AppContent />
      </CycleStoreProvider>
    </SafeAreaProvider>
  );
}
