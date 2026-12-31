import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CalendarDayCell } from '../components/CalendarDayCell';
import { PrimaryScreen } from '../components/PrimaryScreen';
import { AppText, Button, Card, Chip } from '../components/ui';
import { FLOW_OPTIONS } from '../constants/logOptions';
import {
  addCalendarDays,
  diffCalendarDays,
} from '../domain/dateUtils';
import type { CalendarDate } from '../domain/types';
import type { RootStackParamList } from '../navigation/types';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { useTheme } from '../theme/ThemeProvider';
import {
  formatMonthTitle,
  formatWeekRange,
} from '../utils/dateFormat';
import { buildMonthGrid, shiftCalendarMonth } from '../utils/monthGrid';
import {
  buildWeekGrid,
  getWeekStart,
  shiftCalendarWeek,
} from '../utils/weekGrid';

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
type CalendarView = 'month' | 'week';

export function CalendarScreen() {
  const { tokens } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { logs, today, prediction } = useCycleStoreContext();
  const [view, setView] = useState<CalendarView>('month');
  const [visibleDate, setVisibleDate] = useState(today);
  const visibleMonth = `${visibleDate.slice(0, 7)}-01`;
  const visibleWeekStart = getWeekStart(visibleDate);
  const cells = useMemo(() => buildMonthGrid(visibleMonth), [visibleMonth]);
  const weekDays = useMemo(() => buildWeekGrid(visibleDate), [visibleDate]);
  const logsByDate = useMemo(
    () => new Map(logs.map((log) => [log.date, log])),
    [logs],
  );
  const predictedDates = useMemo(() => {
    const dates = new Set<CalendarDate>();
    if (!prediction.predictedNextPeriodStart) {
      return dates;
    }
    for (let index = 0; index < prediction.predictedPeriodLength; index += 1) {
      dates.add(addCalendarDays(prediction.predictedNextPeriodStart, index));
    }
    return dates;
  }, [prediction.predictedNextPeriodStart, prediction.predictedPeriodLength]);
  const fertileDates = useMemo(() => {
    const dates = new Set<CalendarDate>();
    if (!prediction.fertileWindow) {
      return dates;
    }
    const dayCount =
      diffCalendarDays(
        prediction.fertileWindow.end,
        prediction.fertileWindow.start,
      ) + 1;
    for (let index = 0; index < dayCount; index += 1) {
      dates.add(addCalendarDays(prediction.fertileWindow.start, index));
    }
    return dates;
  }, [prediction.fertileWindow]);

  const openDay = (date: CalendarDate) =>
    navigation.navigate('DailyLog', { date });

  const changePeriod = (delta: number) => {
    if (view === 'week') {
      setVisibleDate((date) => shiftCalendarWeek(date, delta));
      return;
    }
    setVisibleDate((date) => shiftCalendarMonth(date, delta));
  };

  const renderDay = (date: CalendarDate, large: boolean) => (
    <CalendarDayCell
      date={date}
      log={logsByDate.get(date)}
      isPredicted={predictedDates.has(date)}
      isFertile={fertileDates.has(date)}
      isOvulation={prediction.ovulationDate === date}
      isToday={date === today}
      large={large}
      onPress={openDay}
    />
  );

  return (
    <PrimaryScreen title="Calendar">
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          gap: tokens.spacing.sm,
        }}
      >
        <Chip
          label="Month"
          selected={view === 'month'}
          onPress={() => setView('month')}
        />
        <Chip
          label="Week"
          selected={view === 'week'}
          onPress={() => setView('week')}
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: tokens.spacing.md,
        }}
      >
        <Button
          title="Previous"
          variant="secondary"
          accessibilityLabel={view === 'week' ? 'Previous week' : 'Previous month'}
          onPress={() => changePeriod(-1)}
        />
        <AppText variant="headline">
          {view === 'week'
            ? formatWeekRange(visibleWeekStart)
            : formatMonthTitle(visibleMonth)}
        </AppText>
        <Button
          title="Next"
          variant="secondary"
          accessibilityLabel={view === 'week' ? 'Next week' : 'Next month'}
          onPress={() => changePeriod(1)}
        />
      </View>

      {view === 'month' ? (
        <Card padded={false} style={{ padding: tokens.spacing.sm }}>
          <View style={{ flexDirection: 'row', marginBottom: tokens.spacing.xs }}>
            {WEEKDAY_LABELS.map((label) => (
              <AppText
                key={label}
                variant="caption"
                color="muted"
                style={{ width: '14.2857%', textAlign: 'center' }}
              >
                {label}
              </AppText>
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {cells.map((date, index) => {
              if (!date) {
                return (
                  <View
                    key={`blank-${index}`}
                    style={{ width: '14.2857%', minHeight: 58 }}
                  />
                );
              }
              return (
                <View key={date} style={{ width: '14.2857%', padding: 2 }}>
                  {renderDay(date, false)}
                </View>
              );
            })}
          </View>
        </Card>
      ) : (
        <Card padded={false} style={{ padding: tokens.spacing.sm }}>
          <View style={{ flexDirection: 'row', marginBottom: tokens.spacing.xs }}>
            {WEEKDAY_LABELS.map((label) => (
              <AppText
                key={label}
                variant="caption"
                color="muted"
                style={{ flex: 1, textAlign: 'center' }}
              >
                {label}
              </AppText>
            ))}
          </View>
          <View style={{ flexDirection: 'row' }}>
            {weekDays.map((date) => (
              <View key={date} style={{ flex: 1, padding: 2 }}>
                {renderDay(date, true)}
              </View>
            ))}
          </View>
        </Card>
      )}

      <Card>
        <AppText variant="headline">Legend</AppText>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: tokens.spacing.md,
            marginTop: tokens.spacing.md,
          }}
        >
          {FLOW_OPTIONS.filter((option) => option.value !== 'none').map(
            (option) => (
              <View
                key={option.value}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: tokens.radii.pill,
                    backgroundColor: tokens.colors.flow[option.value],
                  }}
                />
                <AppText variant="caption">{option.label}</AppText>
              </View>
            ),
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: tokens.radii.pill,
                backgroundColor: tokens.colors.predicted,
              }}
            />
            <AppText variant="caption">Predicted period</AppText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: tokens.radii.pill,
                backgroundColor: tokens.colors.fertile,
              }}
            />
            <AppText variant="caption">Fertile window</AppText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: tokens.radii.sm,
                borderWidth: 2,
                borderColor: tokens.colors.ovulation,
              }}
            />
            <AppText variant="caption">Ovulation estimate</AppText>
          </View>
        </View>
      </Card>

      <AppText variant="caption" color="muted">
        Predicted and fertile markers are estimates. They are not medical advice
        or contraception.
      </AppText>
    </PrimaryScreen>
  );
}
