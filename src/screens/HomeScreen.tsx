import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IrregularityBanner } from '../components/IrregularityBanner';
import { QuickLog } from '../components/QuickLog';
import { StatusCard } from '../components/StatusCard';
import { PrimaryScreen } from '../components/PrimaryScreen';
import { AppText } from '../components/ui';
import type { FlowIntensity } from '../domain/types';
import type { RootStackParamList } from '../navigation/types';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { useTheme } from '../theme/ThemeProvider';
import { formatCalendarDateLong } from '../utils/dateFormat';
import { createEmptyDailyLog } from '../utils/dailyLog';

export function HomeScreen() {
  const { tokens } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { logs, today, metrics, prediction, saveLog, error } =
    useCycleStoreContext();
  const [isQuickLogging, setIsQuickLogging] = useState(false);
  const [quickLogError, setQuickLogError] = useState<string | null>(null);
  const todayLog = logs.find((log) => log.date === today);

  const openDailyLog = () => navigation.navigate('DailyLog', { date: today });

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
    <PrimaryScreen title="Home">
      <AppText variant="body" color="muted" style={{ marginTop: -tokens.spacing.sm }}>
        {formatCalendarDateLong(today)}
      </AppText>

      <StatusCard prediction={prediction} onOpenLog={openDailyLog} />
      <IrregularityBanner assessment={metrics.regularity} />
      <QuickLog
        date={today}
        currentFlow={todayLog?.flowIntensity ?? 'none'}
        disabled={isQuickLogging}
        onSelect={(flow) => void quickLog(flow)}
      />

      {quickLogError ? <AppText color="danger">{quickLogError}</AppText> : null}
      {error ? <AppText color="danger">{error.message}</AppText> : null}
      <AppText variant="caption" color="muted">
        Your data is stored only on this device.
      </AppText>
    </PrimaryScreen>
  );
}
