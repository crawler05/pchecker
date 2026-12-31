import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../components/ui';
import type { RootStackParamList } from './types';
import type { PrimaryRoute } from './types';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface TabButtonProps {
  label: string;
  icon: IconName;
  activeIcon: IconName;
  active: boolean;
  onPress: () => void;
}

function TabButton({
  label,
  icon,
  activeIcon,
  active,
  onPress,
}: TabButtonProps) {
  const { tokens } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        {
          flex: 1,
          minHeight: 56,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 4,
          paddingVertical: 6,
          borderRadius: tokens.radii.pill,
          backgroundColor: active ? tokens.colors.surfaceMuted : 'transparent',
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Ionicons
        name={active ? activeIcon : icon}
        size={22}
        color={active ? tokens.colors.primary : tokens.colors.textMuted}
      />
      <AppText
        variant="caption"
        color={active ? 'primary' : 'muted'}
        style={{ fontSize: 12, lineHeight: 16, marginTop: 2 }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

export interface BottomNavigationProps {
  activeRoute: PrimaryRoute;
  onSelect(route: PrimaryRoute): void;
}

export function BottomNavigation({
  activeRoute,
  onSelect,
}: BottomNavigationProps) {
  const { tokens } = useTheme();
  const { today } = useCycleStoreContext();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: insets.bottom + 12,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          padding: tokens.spacing.sm,
          backgroundColor: tokens.colors.surface,
          borderColor: tokens.colors.border,
          borderWidth: 1,
          borderRadius: tokens.radii.pill,
          shadowColor: tokens.colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 6,
        }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            paddingHorizontal: 32,
          }}
        >
          <TabButton
            label="Today"
            icon="home-outline"
            activeIcon="home"
            active={activeRoute === 'Home'}
            onPress={() => onSelect('Home')}
          />
          <TabButton
            label="Calendar"
            icon="calendar-outline"
            activeIcon="calendar"
            active={activeRoute === 'Calendar'}
            onPress={() => onSelect('Calendar')}
          />
        </View>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            paddingHorizontal: 32,
          }}
        >
          <TabButton
            label="Insights"
            icon="stats-chart-outline"
            activeIcon="stats-chart"
            active={activeRoute === 'Insights'}
            onPress={() => onSelect('Insights')}
          />
        </View>
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel="Quick log today"
          onPress={() => navigation.navigate('DailyLog', { date: today })}
          style={({ pressed }) => ({
            position: 'absolute',
            left: '50%',
            top: tokens.spacing.sm,
            marginLeft: -28,
            width: 56,
            height: 56,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tokens.colors.primary,
            shadowColor: tokens.colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
            elevation: 4,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Ionicons name="add" size={30} color={tokens.colors.primaryText} />
        </Pressable>
      </View>
    </View>
  );
}
