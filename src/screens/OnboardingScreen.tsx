import { useState } from 'react';
import { AppText, Button, Card, Screen, TextField } from '../components/ui';
import {
  compareCalendarDates,
  getLocalCalendarDate,
  isValidCalendarDate,
} from '../domain/dateUtils';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { cycleDataRepository } from '../storage/storage';
import { useTheme } from '../theme/ThemeProvider';
import { createManualCycleStartLog } from '../utils/dailyLog';

export function OnboardingScreen() {
  const { tokens } = useTheme();
  const { settings, updateSettings } = useCycleStoreContext();
  const [cycleLength, setCycleLength] = useState(
    String(settings.baselineCycleLength),
  );
  const [periodLength, setPeriodLength] = useState(
    String(settings.baselinePeriodLength),
  );
  const [lastPeriodStarted, setLastPeriodStarted] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finishOnboarding = async () => {
    const parsedCycleLength = Number(cycleLength);
    const parsedPeriodLength = Number(periodLength);
    const lastPeriodStart = lastPeriodStarted.trim();
    if (
      !Number.isInteger(parsedCycleLength) ||
      parsedCycleLength < 1 ||
      !Number.isInteger(parsedPeriodLength) ||
      parsedPeriodLength < 1
    ) {
      setError('Enter positive whole numbers for cycle and period length.');
      return;
    }
    if (lastPeriodStart && !isValidCalendarDate(lastPeriodStart)) {
      setError('Enter the last period start as YYYY-MM-DD.');
      return;
    }
    if (
      lastPeriodStart &&
      compareCalendarDates(lastPeriodStart, getLocalCalendarDate()) > 0
    ) {
      setError('Last period start cannot be in the future.');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      if (lastPeriodStart) {
        await cycleDataRepository.saveLog(
          createManualCycleStartLog(lastPeriodStart),
        );
      }
      await updateSettings({
        ...settings,
        baselineCycleLength: parsedCycleLength,
        baselinePeriodLength: parsedPeriodLength,
        onboardingCompleted: true,
      });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen>
      <AppText variant="display">Welcome to Cadence</AppText>
      <AppText variant="body" color="muted">
        A calm, local-first period and cycle tracker for Android.
      </AppText>

      <Card>
        <AppText variant="headline">Private by design</AppText>
        <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
          Your logs, settings, and predictions stay on this device. There is no
          account, backend, or cloud sync.
        </AppText>
      </Card>

      <Card>
        <AppText variant="headline" style={{ marginBottom: tokens.spacing.lg }}>
          Your baseline
        </AppText>
        <TextField
          label="Typical cycle length (days)"
          value={cycleLength}
          onChangeText={setCycleLength}
          keyboardType="number-pad"
        />
        <TextField
          label="Typical period length (days)"
          value={periodLength}
          onChangeText={setPeriodLength}
          keyboardType="number-pad"
          style={{ marginTop: tokens.spacing.lg }}
        />
        <TextField
          label="Last period started (YYYY-MM-DD)"
          value={lastPeriodStarted}
          onChangeText={setLastPeriodStarted}
          placeholder="YYYY-MM-DD"
          style={{ marginTop: tokens.spacing.lg }}
        />
        <AppText variant="caption" color="muted" style={{ marginTop: tokens.spacing.sm }}>
          Optional. This adds an editable manual cycle start in Calendar.
        </AppText>
      </Card>

      <Card style={{ borderColor: tokens.colors.warning }}>
        <AppText variant="headline" color="warning">
          Important
        </AppText>
        <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
          All predictions are estimates for informational purposes only. They are
          not medical advice or contraception.
        </AppText>
      </Card>

      {error ? <AppText color="danger">{error}</AppText> : null}
      <Button
        title={isSaving ? 'Saving' : 'Save and continue'}
        onPress={() => void finishOnboarding()}
        disabled={isSaving}
      />
    </Screen>
  );
}
