import type { CyclePhase, CyclePrediction } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText, Button, Card } from './ui';

const PHASE_LABELS: Record<CyclePhase, string> = {
  menstrual: 'Menstrual phase',
  follicular: 'Follicular phase',
  ovulation: 'Ovulation estimate',
  luteal: 'Luteal phase',
  late: 'Late period',
};

export interface StatusCardProps {
  prediction: CyclePrediction;
  onOpenLog: () => void;
}

export function StatusCard({ prediction, onOpenLog }: StatusCardProps) {
  const { tokens } = useTheme();
  const hasPrediction = prediction.predictedNextPeriodStart !== null;
  const title = prediction.isLate
    ? `Period ${prediction.daysLate} day(s) late`
    : hasPrediction && prediction.phase
      ? PHASE_LABELS[prediction.phase]
      : 'Start tracking your cycle';
  const body = prediction.isLate
    ? `Estimated start was ${prediction.predictedNextPeriodStart}. Log a new period if it has started.`
    : hasPrediction
      ? `${prediction.currentCycleDay ? `Cycle day ${prediction.currentCycleDay}. ` : ''}Estimated next period: ${prediction.predictedNextPeriodStart}.`
      : 'Log bleeding or use a manual cycle start to begin predictions.';

  return (
    <Card
      style={prediction.isLate ? { borderColor: tokens.colors.danger } : undefined}
    >
      <AppText variant="headline" color={prediction.isLate ? 'danger' : 'text'}>
        {title}
      </AppText>
      <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
        {body}
      </AppText>
      <Button
        title="Open daily log"
        onPress={onOpenLog}
        textColor={tokens.colors.primaryText}
        textStyle={{ fontWeight: '700' }}
        style={{
          marginTop: tokens.spacing.lg,
          alignSelf: 'stretch',
          minHeight: 52,
          backgroundColor: tokens.colors.primary,
          borderColor: tokens.colors.primary,
          borderRadius: tokens.radii.pill,
        }}
      />
      <AppText variant="caption" color="muted" style={{ marginTop: tokens.spacing.md }}>
        Estimates are informational only. They are not medical advice or
        contraception.
      </AppText>
    </Card>
  );
}
