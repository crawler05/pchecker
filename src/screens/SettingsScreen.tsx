import { useEffect, useState } from 'react';
import { Alert, Switch, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {
  importJsonBackupFile,
  resetLocalData,
  shareBackup,
} from '../backup/backup';
import type { BackupFormat, BackupImportMode } from '../backup/backup';
import { PrimaryScreen } from '../components/PrimaryScreen';
import { ThemeSwatch } from '../components/ThemeSwatch';
import { AppText, Button, Card, TextField } from '../components/ui';
import {
  clearAppLockCredentials,
  configureAppLock,
  isAppLockConfigured,
  isValidAppLockPin,
} from '../security/appLock';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { cycleDataRepository } from '../storage/storage';
import { useTheme } from '../theme/ThemeProvider';
import { THEME_OPTIONS } from '../theme/themes';

function SettingSwitch({
  label,
  description,
  value,
  onValueChange,
}: {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  const { tokens } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: tokens.spacing.md,
      }}
    >
      <View style={{ flex: 1 }}>
        <AppText variant="body">{label}</AppText>
        {description ? (
          <AppText variant="caption" color="muted">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: tokens.colors.border,
          true: tokens.colors.primary,
        }}
        thumbColor={value ? tokens.colors.primaryText : tokens.colors.surface}
      />
    </View>
  );
}

export function SettingsScreen({
  onOpenAbout,
}: {
  onOpenAbout: () => void;
}) {
  const { tokens, theme, setTheme } = useTheme();
  const { settings, updateSettings, refresh, error: storeError } =
    useCycleStoreContext();
  const [cycleLength, setCycleLength] = useState(
    String(settings.baselineCycleLength),
  );
  const [periodLength, setPeriodLength] = useState(
    String(settings.baselinePeriodLength),
  );
  const [mergeGap, setMergeGap] = useState(String(settings.mergeGapDays));
  const [upcomingEnabled, setUpcomingEnabled] = useState(
    settings.notifications.upcomingPeriodEnabled,
  );
  const [daysBefore, setDaysBefore] = useState(
    String(settings.notifications.upcomingPeriodDaysBefore),
  );
  const [fertileEnabled, setFertileEnabled] = useState(
    settings.notifications.fertileWindowEnabled,
  );
  const [lateEnabled, setLateEnabled] = useState(
    settings.notifications.lateCheckInEnabled,
  );
  const [lockEnabled, setLockEnabled] = useState(settings.appLockEnabled);
  const [lockConfigured, setLockConfigured] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void isAppLockConfigured()
      .then((configured) => {
        if (!cancelled) {
          setLockConfigured(configured);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const saveSettings = async () => {
    const parsedCycleLength = Number(cycleLength);
    const parsedPeriodLength = Number(periodLength);
    const parsedMergeGap = Number(mergeGap);
    const parsedDaysBefore = Number(daysBefore);
    if (
      !Number.isInteger(parsedCycleLength) ||
      parsedCycleLength < 1 ||
      !Number.isInteger(parsedPeriodLength) ||
      parsedPeriodLength < 1 ||
      !Number.isInteger(parsedMergeGap) ||
      parsedMergeGap < 0 ||
      !Number.isInteger(parsedDaysBefore) ||
      parsedDaysBefore < 0
    ) {
      setError('Enter valid whole numbers for cycle, period, gap, and reminder settings.');
      return;
    }
    if (lockEnabled && (!lockConfigured || pin.length > 0)) {
      if (!isValidAppLockPin(pin)) {
        setError(
          lockConfigured
            ? 'Enter a new 4 to 6 digit PIN or leave both PIN fields blank.'
            : 'Create a 4 to 6 digit PIN.',
        );
        return;
      }
      if (pin !== confirmPin) {
        setError('PIN confirmation does not match.');
        return;
      }
    }

    setIsSaving(true);
    setError(null);
    setMessage(null);
    try {
      if (lockEnabled && (!lockConfigured || pin.length > 0)) {
        await configureAppLock(pin);
      }
      if (!lockEnabled && settings.appLockEnabled) {
        await clearAppLockCredentials();
      }
      await updateSettings({
        ...settings,
        baselineCycleLength: parsedCycleLength,
        baselinePeriodLength: parsedPeriodLength,
        mergeGapDays: parsedMergeGap,
        theme,
        appLockEnabled: lockEnabled,
        notifications: {
          upcomingPeriodEnabled: upcomingEnabled,
          upcomingPeriodDaysBefore: parsedDaysBefore,
          fertileWindowEnabled: fertileEnabled,
          lateCheckInEnabled: lateEnabled,
        },
      });
      setLockConfigured(lockEnabled);
      setPin('');
      setConfirmPin('');
      setMessage('Settings saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  const exportBackup = async (format: BackupFormat) => {
    setIsWorking(true);
    setError(null);
    setMessage(null);
    try {
      await shareBackup(cycleDataRepository, format);
      setMessage(`Shared ${format.toUpperCase()} backup.`);
    } catch (backupError) {
      setError(backupError instanceof Error ? backupError.message : String(backupError));
    } finally {
      setIsWorking(false);
    }
  };

  const importBackup = async (mode: BackupImportMode) => {
    setIsWorking(true);
    setError(null);
    setMessage(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) {
        return;
      }
      const file = result.assets[0];
      const importResult = await importJsonBackupFile(
        cycleDataRepository,
        file.uri,
        mode,
      );
      await refresh();
      setMessage(
        `Imported ${importResult.importedLogCount} log(s) using ${mode} mode.`,
      );
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : String(importError));
    } finally {
      setIsWorking(false);
    }
  };

  const reset = async () => {
    setIsWorking(true);
    setError(null);
    setMessage(null);
    try {
      await resetLocalData(cycleDataRepository);
      await clearAppLockCredentials();
      await refresh();
      setMessage('Local data reset.');
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : String(resetError));
    } finally {
      setIsWorking(false);
    }
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset all local data?',
      'This permanently deletes your logs, settings, app-lock PIN, and scheduled reminders from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => void reset() },
      ],
    );
  };

  return (
    <PrimaryScreen title="Settings">

      <Card>
        <AppText variant="headline">Appearance</AppText>
        <AppText
          variant="caption"
          color="muted"
          style={{ marginTop: tokens.spacing.xs }}
        >
          Choose a soft theme. Your selection is saved on this device.
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: tokens.spacing.sm,
            marginTop: tokens.spacing.md,
          }}
        >
          {THEME_OPTIONS.map((option) => (
            <ThemeSwatch
              key={option.id}
              themeId={option.id}
              label={option.label}
              selected={theme === option.id}
              onPress={() => {
                void setTheme(option.id).catch((themeError: unknown) => {
                  setError(
                    themeError instanceof Error
                      ? themeError.message
                      : String(themeError),
                  );
                });
              }}
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="headline" style={{ marginBottom: tokens.spacing.lg }}>
          Cycle baselines
        </AppText>
        <TextField
          label="Baseline cycle length (days)"
          value={cycleLength}
          onChangeText={setCycleLength}
          keyboardType="number-pad"
        />
        <TextField
          label="Baseline period length (days)"
          value={periodLength}
          onChangeText={setPeriodLength}
          keyboardType="number-pad"
          style={{ marginTop: tokens.spacing.lg }}
        />
        <TextField
          label="Short-gap merge (days)"
          value={mergeGap}
          onChangeText={setMergeGap}
          keyboardType="number-pad"
          style={{ marginTop: tokens.spacing.lg }}
        />
      </Card>

      <Card>
        <AppText variant="headline" style={{ marginBottom: tokens.spacing.lg }}>
          Notifications
        </AppText>
        <SettingSwitch
          label="Upcoming period reminder"
          value={upcomingEnabled}
          onValueChange={setUpcomingEnabled}
        />
        <TextField
          label="Days before predicted period"
          value={daysBefore}
          onChangeText={setDaysBefore}
          keyboardType="number-pad"
          style={{ marginTop: tokens.spacing.lg, marginBottom: tokens.spacing.lg }}
        />
        <SettingSwitch
          label="Fertile window reminder"
          value={fertileEnabled}
          onValueChange={setFertileEnabled}
        />
        <View style={{ height: tokens.spacing.lg }} />
        <SettingSwitch
          label="Late check-in"
          value={lateEnabled}
          onValueChange={setLateEnabled}
        />
      </Card>

      <Card>
        <AppText variant="headline" style={{ marginBottom: tokens.spacing.lg }}>
          App lock
        </AppText>
        <SettingSwitch
          label="Biometric lock with PIN fallback"
          description="Biometric unlock is used when available; your PIN is the fallback."
          value={lockEnabled}
          onValueChange={setLockEnabled}
        />
        {lockEnabled ? (
          <View style={{ marginTop: tokens.spacing.lg }}>
            <AppText variant="caption" color="muted">
              Your PIN is salted and hashed in SecureStore. Leave both PIN fields blank to keep an existing PIN.
            </AppText>
            <TextField
              label={lockConfigured ? 'New PIN (optional)' : 'Create PIN (4-6 digits)'}
              value={pin}
              onChangeText={setPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
              style={{ marginTop: tokens.spacing.md }}
            />
            <TextField
              label="Confirm PIN"
              value={confirmPin}
              onChangeText={setConfirmPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
              style={{ marginTop: tokens.spacing.lg }}
            />
          </View>
        ) : null}
      </Card>

      <Button
        title={isSaving ? 'Saving' : 'Save settings'}
        onPress={() => void saveSettings()}
        disabled={isSaving}
      />
      <Button
        title="About Cadence"
        variant="secondary"
        onPress={onOpenAbout}
        style={{ borderRadius: tokens.radii.pill }}
      />

      <Card>
        <AppText variant="headline">Backup and restore</AppText>
        <AppText variant="caption" color="muted" style={{ marginTop: tokens.spacing.xs }}>
          JSON includes logs and settings. CSV includes logs and a settings record.
        </AppText>
        <Button
          title="Export JSON"
          variant="secondary"
          onPress={() => void exportBackup('json')}
          disabled={isWorking}
          style={{ marginTop: tokens.spacing.lg }}
        />
        <Button
          title="Export CSV"
          variant="secondary"
          onPress={() => void exportBackup('csv')}
          disabled={isWorking}
          style={{ marginTop: tokens.spacing.sm }}
        />
        <Button
          title="Import JSON (merge)"
          variant="secondary"
          onPress={() => void importBackup('merge')}
          disabled={isWorking}
          style={{ marginTop: tokens.spacing.sm }}
        />
        <Button
          title="Import JSON (replace)"
          variant="secondary"
          onPress={() => void importBackup('replace')}
          disabled={isWorking}
          style={{ marginTop: tokens.spacing.sm }}
        />
      </Card>

      <Card style={{ borderColor: tokens.colors.danger }}>
        <AppText variant="headline" color="danger">
          Reset local data
        </AppText>
        <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
          Permanently delete logs, settings, app-lock credentials, and scheduled reminders from this device.
        </AppText>
        <Button
          title="Reset all local data"
          variant="danger"
          onPress={confirmReset}
          disabled={isWorking}
          style={{ marginTop: tokens.spacing.lg }}
        />
      </Card>

      {message ? <AppText color="success">{message}</AppText> : null}
      {error ? <AppText color="danger">{error}</AppText> : null}
      {storeError ? <AppText color="danger">{storeError.message}</AppText> : null}
    </PrimaryScreen>
  );
}
