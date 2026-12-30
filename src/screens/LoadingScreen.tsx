import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../components/BrandMark';
import { AppText } from '../components/ui';
import { useTheme } from '../theme/ThemeProvider';

export function LoadingScreen() {
  const { tokens } = useTheme();

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: tokens.colors.background }}
    >
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: 16,
        }}
      >
        <BrandMark />
        <ActivityIndicator size="large" color={tokens.colors.primary} />
        <AppText variant="body" color="muted">
          Loading your local data
        </AppText>
      </View>
    </SafeAreaView>
  );
}
