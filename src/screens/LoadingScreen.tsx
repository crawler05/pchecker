import { ActivityIndicator, Image, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
          gap: tokens.spacing.md,
          padding: tokens.spacing.lg,
        }}
      >
        <Image
          accessible
          accessibilityRole="image"
          accessibilityLabel="Cadence logo"
          source={require('../../assets/logo.png')}
          resizeMode="contain"
          style={{ width: 160, height: 160, borderRadius: 32 }}
        />
        <ActivityIndicator size="large" color={tokens.colors.primary} />
        <AppText variant="body" color="muted">
          Loading your local data
        </AppText>
      </View>
    </SafeAreaView>
  );
}
