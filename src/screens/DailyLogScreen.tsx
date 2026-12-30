import { useState } from 'react';
import { Switch, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, Button, Card, Chip, Screen, TextField } from '../components/ui';
import {
  DISCHARGE_OPTIONS,
  ENERGY_LEVEL_OPTIONS,
  FLOW_OPTIONS,
  INTIMACY_OPTIONS,
  MOOD_OPTIONS,
  SYMPTOM_OPTIONS,
} from '../constants/logOptions';
import { getLocalCalendarDate } from '../domain/dateUtils';
import type { FlowIntensity } from '../domain/types';
import type { RootStackParamList } from '../navigation/types';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { useTheme } from '../theme/ThemeProvider';
import { formatCalendarDateLong } from '../utils/dateFormat';
import { createEmptyDailyLog, toggleItem } from '../utils/dailyLog';

interface DailyLogFormState {
  flowIntensity: FlowIntensity;
  symptoms: string[];
  moods: string[];
  discharge: string | null;
  energyLevel: number | null;
  intimacy: string | null;
  notes: string;
  manualCycleStart: boolean;
  manualPeriodEnd: boolean;
}

type DailyLogScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'DailyLog'
>;

export function DailyLogScreen({ route, navigation }: DailyLogScreenProps) {
  const { tokens } = useTheme();
  const { logs, saveLog } = useCycleStoreContext();
  const date = route.params?.date ?? getLocalCalendarDate();
  const [form, setForm] = useState<DailyLogFormState>(() => {
    const log =
      logs.find((item) => item.date === date) ?? createEmptyDailyLog(date);
    return {
      flowIntensity: log.flowIntensity,
      symptoms: log.symptoms,
      moods: log.moods,
      discharge: log.discharge ?? 'None',
      energyLevel: log.energyLevel,
      intimacy: log.intimacy ?? 'None',
      notes: log.notes,
      manualCycleStart: log.manualCycleStart ?? false,
      manualPeriodEnd: log.manualPeriodEnd ?? false,
    };
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateForm<K extends keyof DailyLogFormState>(
    key: K,
    value: DailyLogFormState[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const save = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await saveLog({ date, ...form });
      navigation.goBack();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  const chipGroupStyle = {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: tokens.spacing.sm,
    marginTop: tokens.spacing.md,
  };

  return (
    <Screen>
      <AppText variant="title">{formatCalendarDateLong(date)}</AppText>

      <Card>
        <AppText variant="headline">Flow intensity</AppText>
        <View style={chipGroupStyle}>
          {FLOW_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              selected={form.flowIntensity === option.value}
              onPress={() => updateForm('flowIntensity', option.value)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="headline">Symptoms</AppText>
        <View style={chipGroupStyle}>
          {SYMPTOM_OPTIONS.map((option) => (
            <Chip
              key={option}
              label={option}
              selected={form.symptoms.includes(option)}
              onPress={() =>
                updateForm('symptoms', toggleItem(form.symptoms, option))
              }
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="headline">Mood</AppText>
        <View style={chipGroupStyle}>
          {MOOD_OPTIONS.map((option) => (
            <Chip
              key={option}
              label={option}
              selected={form.moods.includes(option)}
              onPress={() => updateForm('moods', toggleItem(form.moods, option))}
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="headline">Discharge</AppText>
        <View style={chipGroupStyle}>
          {DISCHARGE_OPTIONS.map((option) => (
            <Chip
              key={option}
              label={option}
              selected={form.discharge === option}
              onPress={() => updateForm('discharge', option)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="headline">Energy level</AppText>
        <AppText variant="caption" color="muted">
          Tap a selected level again to clear it.
        </AppText>
        <View style={chipGroupStyle}>
          {ENERGY_LEVEL_OPTIONS.map((option) => (
            <Chip
              key={option}
              label={String(option)}
              selected={form.energyLevel === option}
              onPress={() =>
                updateForm(
                  'energyLevel',
                  form.energyLevel === option ? null : option,
                )
              }
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="headline">Intimacy</AppText>
        <View style={chipGroupStyle}>
          {INTIMACY_OPTIONS.map((option) => (
            <Chip
              key={option}
              label={option}
              selected={form.intimacy === option}
              onPress={() => updateForm('intimacy', option)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <TextField
          label="Notes"
          value={form.notes}
          onChangeText={(notes) => updateForm('notes', notes)}
          placeholder="How are you feeling?"
          multiline
          maxLength={2000}
        />
      </Card>

      <Card>
        <AppText variant="headline" style={{ marginBottom: tokens.spacing.md }}>
          Manual overrides
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: tokens.spacing.md,
          }}
        >
          <AppText variant="body" style={{ flex: 1 }}>
            Start a new cycle on this date
          </AppText>
          <Switch
            accessibilityLabel="Start a new cycle on this date"
            value={form.manualCycleStart}
            onValueChange={(value) => updateForm('manualCycleStart', value)}
            trackColor={{
              false: tokens.colors.border,
              true: tokens.colors.primary,
            }}
            thumbColor={
              form.manualCycleStart
                ? tokens.colors.primaryText
                : tokens.colors.surface
            }
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: tokens.spacing.md,
            marginTop: tokens.spacing.lg,
          }}
        >
          <AppText variant="body" style={{ flex: 1 }}>
            End the current period on this date
          </AppText>
          <Switch
            accessibilityLabel="End the current period on this date"
            value={form.manualPeriodEnd}
            onValueChange={(value) => updateForm('manualPeriodEnd', value)}
            trackColor={{
              false: tokens.colors.border,
              true: tokens.colors.primary,
            }}
            thumbColor={
              form.manualPeriodEnd
                ? tokens.colors.primaryText
                : tokens.colors.surface
            }
          />
        </View>
      </Card>

      {error ? <AppText color="danger">{error}</AppText> : null}
      <Button
        title={isSaving ? 'Saving…' : 'Save log'}
        onPress={() => void save()}
        disabled={isSaving}
      />
    </Screen>
  );
}
