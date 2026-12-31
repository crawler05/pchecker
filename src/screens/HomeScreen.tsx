import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { QuickLog } from '../components/QuickLog';
import { StatusCard } from '../components/StatusCard';
import { AppText, Screen } from '../components/ui';
import {
  addCalendarDays,
  getMondayBasedWeekday,
  parseCalendarDate,
} from '../domain/dateUtils';
import type { CalendarDate, FlowIntensity } from '../domain/types';
import type { RootStackParamList } from '../navigation/types';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { useTheme } from '../theme/ThemeProvider';
import { createEmptyDailyLog } from '../utils/dailyLog';

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export function HomeScreen({
  onOpenSettings,
}: {
  onOpenSettings: () => void;
}) {
  const { tokens } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { logs, today, prediction, saveLog, error } = useCycleStoreContext();
  const [isQuickLogging, setIsQuickLogging] = useState(false);
  const [quickLogError, setQuickLogError] = useState<string | null>(null);
  const todayLog = logs.find((log) => log.date === today);
  const weekDates = Array.from({ length: 7 }, (_, index) =>
    addCalendarDays(today, index - 3),
  );

  const openDailyLog = (date: CalendarDate) =>
    navigation.navigate('DailyLog', { date });

  const quickLog = async (flowIntensity: FlowIntensity) => {
    setIsQuickLogging(true);
    setQuickLogError(null);
    try {
      await saveLog({
        ...(todayLog ?? createEmptyDailyLog(today)),
        flowIntensity,
      });
    } catch (saveError) {
      setQuickLogError(
        saveError instanceof Error ? saveError.message : String(saveError),
      );
    } finally {
      setIsQuickLogging(false);
    }
  };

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
        <View style={{ flexShrink: 1 }}>
          <AppText variant="title" accessibilityRole="header">
            {getGreeting()}
          </AppText>
          <AppText variant="caption" color="muted">
            Your cycle at a glance
          </AppText>
        </View>
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          onPress={onOpenSettings}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tokens.colors.surface,
            borderColor: tokens.colors.border,
            borderWidth: 1,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Ionicons
            name="settings-outline"
            size={22}
            color={tokens.colors.text}
          />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', gap: 2 }}>
        {weekDates.map((date) => {
          const isToday = date === today;
          const parts = parseCalendarDate(date);
          return (
            <Pressable
              key={date}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`Open daily log for ${date}`}
              accessibilityState={{ selected: isToday }}
              onPress={() => openDailyLog(date)}
              style={({ pressed }) => [
                {
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: tokens.spacing.sm,
                  borderRadius: tokens.radii.md,
                  borderWidth: 1,
                  borderColor: isToday
                    ? tokens.colors.primary
                    : tokens.colors.border,
                  backgroundColor: isToday
                    ? tokens.colors.primary
                    : tokens.colors.surface,
                },
                pressed && { opacity: 0.7 },
              ]}
            >
              <AppText
                variant="caption"
                color={isToday ? 'primaryText' : 'muted'}
                style={{ fontSize: 11, lineHeight: 14 }}
              >
                {WEEKDAY_LABELS[getMondayBasedWeekday(date)]}
              </AppText>
              <AppText
                variant="body"
                color={isToday ? 'primaryText' : 'text'}
                style={{ fontWeight: '600', marginTop: 2 }}
              >
                {parts.day}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <StatusCard prediction={prediction} today={today} />

      <QuickLog
        date={today}
        currentFlow={todayLog?.flowIntensity ?? 'none'}
        disabled={isQuickLogging}
        onSelect={(flow) => void quickLog(flow)}
        onOpenLog={() => openDailyLog(today)}
      />

      {quickLogError ? <AppText color="danger">{quickLogError}</AppText> : null}
      {error ? <AppText color="danger">{error.message}</AppText> : null}
      <AppText variant="caption" color="muted">
        Your data is stored only on this device.
      </AppText>
    </Screen>
  );
}
