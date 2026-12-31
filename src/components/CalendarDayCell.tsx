import { Pressable, View } from 'react-native';
import { FLOW_OPTIONS } from '../constants/logOptions';
import type { CalendarDate, DailyLog } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { formatCalendarDateLong } from '../utils/dateFormat';
import { AppText } from './ui';

export interface CalendarDayCellProps {
  date: CalendarDate;
  log?: DailyLog;
  isPredicted: boolean;
  isFertile: boolean;
  isOvulation: boolean;
  isToday: boolean;
  large?: boolean;
  onPress: (date: CalendarDate) => void;
}

export function CalendarDayCell({
  date,
  log,
  isPredicted,
  isFertile,
  isOvulation,
  isToday,
  large = false,
  onPress,
}: CalendarDayCellProps) {
  const { tokens } = useTheme();
  const flow = log?.flowIntensity ?? 'none';
  const flowLabel = FLOW_OPTIONS.find((option) => option.value === flow)?.label;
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
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityParts.join('. ')}
      onPress={() => onPress(date)}
      style={({ pressed }) => ({
        minHeight: large ? 88 : 54,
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
              borderRadius: tokens.radii.pill,
              backgroundColor: tokens.colors.flow[flow],
            }}
          />
        ) : null}
        {isPredicted ? (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: tokens.radii.pill,
              backgroundColor: tokens.colors.predicted,
            }}
          />
        ) : null}
        {isFertile ? (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: tokens.radii.pill,
              backgroundColor: tokens.colors.fertile,
            }}
          />
        ) : null}
      </View>
    </Pressable>
  );
}
