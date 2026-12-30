import { ActivityIndicator, Image, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../components/ui';

export function LoadingScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#121218' }}>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: 16,
        }}
      >
        <Image
          accessible
          accessibilityRole="image"
          accessibilityLabel="Cadence logo"
          source={require('../../assets/logo-transparent.png')}
          resizeMode="contain"
          style={{ width: 160, height: 160 }}
        />
        <ActivityIndicator size="large" color="#C4B5FD" />
        <AppText variant="body" style={{ color: '#A7A7B3' }}>
          Loading your local data
        </AppText>
      </View>
    </SafeAreaView>
  );
}
