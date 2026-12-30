jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock('expo-sqlite', () => jest.requireActual('../test/expoSqliteMock'));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_APP_SETTINGS } from '../domain/types';
import type { AppSettings, DailyLog } from '../domain/types';
import {
  cycleDataRepository,
  validateAppSettings,
  validateDailyLog,
  validateDailyLogs,
} from './storage';
import { getSettingsValue } from './sqliteSettings';

function makeLog(
  date: string,
  flowIntensity: DailyLog['flowIntensity'] = 'none',
): DailyLog {
  return {
    date,
    flowIntensity,
    symptoms: [],
    moods: [],
    discharge: null,
    energyLevel: null,
    intimacy: null,
    notes: '',
    manualCycleStart: false,
    manualPeriodEnd: false,
  };
}

function makeSettings(): AppSettings {
  return {
    ...DEFAULT_APP_SETTINGS,
    baselineCycleLength: 30,
    notifications: {
      ...DEFAULT_APP_SETTINGS.notifications,
      upcomingPeriodDaysBefore: 3,
    },
  };
}

describe('cycleDataRepository', () => {
  beforeEach(async () => {
    await cycleDataRepository.clear();
  });

  it('sorts, updates, retrieves, and deletes daily logs', async () => {
    const earlier = makeLog('2024-01-01', 'light');
    const later = makeLog('2024-01-02', 'medium');
    await cycleDataRepository.saveLog(later);
    await cycleDataRepository.saveLog(earlier);

    expect((await cycleDataRepository.listLogs()).map((log) => log.date)).toEqual([
      '2024-01-01',
      '2024-01-02',
    ]);

    await cycleDataRepository.saveLog({
      ...earlier,
      flowIntensity: 'heavy',
      notes: 'updated',
    });
    expect(await cycleDataRepository.getLog(earlier.date)).toMatchObject({
      flowIntensity: 'heavy',
      notes: 'updated',
    });
    expect(await cycleDataRepository.listLogs()).toHaveLength(2);

    await cycleDataRepository.deleteLog(later.date);
    expect((await cycleDataRepository.listLogs()).map((log) => log.date)).toEqual([
      '2024-01-01',
    ]);
  });

  it('provides default settings and persists updates', async () => {
    expect(await cycleDataRepository.getSettings()).toEqual(DEFAULT_APP_SETTINGS);
    expect(await getSettingsValue('theme')).toBe('rose');
    const settings = { ...makeSettings(), theme: 'rose' as const };
    await cycleDataRepository.saveSettings(settings);
    expect(await cycleDataRepository.getSettings()).toEqual(settings);
    expect(await getSettingsValue('theme')).toBe('rose');
  });

  it('migrates legacy AsyncStorage settings into SQLite', async () => {
    const legacySettings = {
      baselineCycleLength: 31,
      baselinePeriodLength: 6,
      mergeGapDays: 2,
      themeMode: 'dark',
      onboardingCompleted: true,
      appLockEnabled: false,
      notifications: { ...DEFAULT_APP_SETTINGS.notifications },
    };
    await AsyncStorage.setItem(
      'pchecker.settings.v1',
      JSON.stringify(legacySettings),
    );

    expect(await cycleDataRepository.getSettings()).toEqual({
      ...DEFAULT_APP_SETTINGS,
      baselineCycleLength: 31,
      baselinePeriodLength: 6,
      onboardingCompleted: true,
      theme: 'rose',
    });
    expect(await AsyncStorage.getItem('pchecker.settings.v1')).toBeNull();
  });

  it('replaces logs and settings together and clears local data', async () => {
    const settings = makeSettings();
    await cycleDataRepository.replaceData([makeLog('2024-01-01', 'light')], settings);
    expect(await cycleDataRepository.listLogs()).toHaveLength(1);
    expect(await cycleDataRepository.getSettings()).toEqual(settings);

    await cycleDataRepository.clear();
    expect(await cycleDataRepository.listLogs()).toEqual([]);
    expect(await cycleDataRepository.getSettings()).toEqual(DEFAULT_APP_SETTINGS);
  });
});

describe('storage validation', () => {
  it('rejects invalid dates and duplicate log dates', () => {
    const log = makeLog('2024-01-01', 'light');
    expect(() => validateDailyLog({ ...log, date: '2024-02-30' })).toThrow(
      'valid YYYY-MM-DD',
    );
    expect(() => validateDailyLogs([log, log])).toThrow('duplicate date');
  });

  it('accepts legacy themeMode and rejects unknown themes', () => {
    const legacySettings = {
      ...makeSettings(),
      themeMode: 'system',
    };
    delete (legacySettings as Partial<AppSettings>).theme;
    expect(validateAppSettings(legacySettings).theme).toBe('rose');
    expect(() =>
      validateAppSettings({ ...makeSettings(), theme: 'blue' }),
    ).toThrow('settings.theme is not supported');
  });
});
