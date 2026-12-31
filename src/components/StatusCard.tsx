import { View } from 'react-native';
import { diffCalendarDays } from '../domain/dateUtils';
import type { CalendarDate, CyclePhase, CyclePrediction } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText, Card } from './ui';

const PHASE_LABELS: Record<CyclePhase, string> = {
  menstrual: 'Menstrual phase',
  follicular: 'Follicular phase',
  ovulation: 'Ovulation estimate',
  luteal: 'Luteal phase',
  late: 'Late period',
};

function formatDayCount(value: number): string {
  return `${value} ${value === 1 ? 'day' : 'days'}`;
}

export interface StatusCardProps {
  prediction: CyclePrediction;
  today: CalendarDate;
}

export function StatusCard({ prediction, today }: StatusCardProps) {
  const { tokens } = useTheme();
  const nextPeriod = prediction.predictedNextPeriodStart;
  const daysUntil = nextPeriod ? diffCalendarDays(nextPeriod, today) : null;
  let timingLabel = 'Start tracking your cycle';
  let timingDetail = 'Log a period to see your cycle estimates.';

  if (nextPeriod && daysUntil !== null) {
    timingDetail = `Estimated next period: ${nextPeriod}`;
    if (prediction.isLate) {
      timingLabel = `${formatDayCount(prediction.daysLate)} late`;
    } else if (daysUntil === 0) {
      timingLabel = 'Period due today';
    } else {
      timingLabel = `${formatDayCount(daysUntil)} until next period`;
    }
  }

  const phaseLabel = prediction.phase
    ? PHASE_LABELS[prediction.phase]
    : 'Not tracked';

  return (
    <Card style={{ alignItems: 'center', paddingVertical: tokens.spacing.xl }}>
      <View
        style={{
          width: 216,
          height: 216,
          borderRadius: 108,
          borderWidth: 12,
          borderColor: tokens.colors.primary,
          backgroundColor: tokens.colors.surfaceMuted,
          alignItems: 'center',
          justifyContent: 'center',
          padding: tokens.spacing.lg,
        }}
      >
        <AppText variant="caption" color="muted">
          Cycle day
        </AppText>
        <AppText
          variant="display"
          style={{ fontSize: 52, lineHeight: 60, fontWeight: '700' }}
        >
          {prediction.currentCycleDay ?? '—'}
        </AppText>
        <AppText variant="body" color="primary" style={{ textAlign: 'center' }}>
          {phaseLabel}
        </AppText>
        <AppText
          variant="caption"
          color="muted"
          style={{ marginTop: tokens.spacing.sm, textAlign: 'center' }}
        >
          {timingLabel}
        </AppText>
      </View>
      <AppText
        variant="caption"
        color="muted"
        style={{ marginTop: tokens.spacing.lg, textAlign: 'center' }}
      >
        {timingDetail}
      </AppText>
    </Card>
  );
}
