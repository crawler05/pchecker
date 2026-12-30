import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PrimaryScreen } from '../components/PrimaryScreen';
import { AppText, Button, Card } from '../components/ui';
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
  formatCalendarDateLong,
  formatMonthTitle,
} from '../utils/dateFormat';
import { buildMonthGrid, shiftCalendarMonth } from '../utils/monthGrid';

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export function CalendarScreen() {
  const { tokens } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { logs, today, prediction } = useCycleStoreContext();
  const [visibleMonth, setVisibleMonth] = useState(
    () => `${today.slice(0, 7)}-01`,
  );
  const cells = useMemo(() => buildMonthGrid(visibleMonth), [visibleMonth]);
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
      dates.add(
        addCalendarDays(prediction.predictedNextPeriodStart, index),
      );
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

  return (
    <PrimaryScreen title="Calendar">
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
          accessibilityLabel="Previous month"
          onPress={() => setVisibleMonth((month) => shiftCalendarMonth(month, -1))}
        />
        <AppText variant="headline">{formatMonthTitle(visibleMonth)}</AppText>
        <Button
          title="Next"
          variant="secondary"
          accessibilityLabel="Next month"
          onPress={() => setVisibleMonth((month) => shiftCalendarMonth(month, 1))}
        />
      </View>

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

            const log = logsByDate.get(date);
            const flow = log?.flowIntensity ?? 'none';
            const isPredicted = predictedDates.has(date);
            const isFertile = fertileDates.has(date);
            const isOvulation = prediction.ovulationDate === date;
            const isToday = date === today;
            const flowLabel = FLOW_OPTIONS.find(
              (option) => option.value === flow,
            )?.label;
            const accessibilityParts = [formatCalendarDateLong(date)];
            if (log) {
              accessibilityParts.push(`Flow: ${flowLabel}`);
            }
            if (isPredicted) {
              accessibilityParts.push('Predicted period');
            }
            if (isFertile) {
              accessibilityParts.push('Estimated fertile window');
            }
            if (isOvulation) {
              accessibilityParts.push('Estimated ovulation');
            }

            return (
              <View key={date} style={{ width: '14.2857%', padding: 2 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={accessibilityParts.join('. ')}
                  onPress={() => openDay(date)}
                  style={({ pressed }) => ({
                    minHeight: 54,
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: tokens.spacing.xs,
                    borderRadius: tokens.radii.md,
                    borderWidth: isToday || isOvulation ? 2 : 1,
                    borderColor: isOvulation
                      ? tokens.colors.ovulation
                      : isToday
                        ? tokens.colors.primary
                        : tokens.colors.border,
                    backgroundColor: isFertile
                      ? tokens.colors.surfaceMuted
                      : tokens.colors.surface,
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <AppText variant="caption">{Number(date.slice(-2))}</AppText>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 3,
                      marginTop: tokens.spacing.xs,
                    }}
                  >
                    {flow !== 'none' ? (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: tokens.colors.flow[flow],
                        }}
                      />
                    ) : null}
                    {isPredicted ? (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: tokens.colors.predicted,
                        }}
                      />
                    ) : null}
                    {isFertile ? (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: tokens.colors.fertile,
                        }}
                      />
                    ) : null}
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      </Card>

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
                    borderRadius: 5,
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
                borderRadius: 5,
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
                borderRadius: 5,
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
                borderRadius: 3,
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
