jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock('expo-sqlite', () => jest.requireActual('../test/expoSqliteMock'));
jest.mock('expo-file-system', () => ({
  cacheDirectory: 'file:///cache/',
  writeAsStringAsync: jest.fn(async () => undefined),
  readAsStringAsync: jest.fn(async () => ''),
}));
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));
jest.mock('../notifications/notifications', () => ({
  cancelAllCycleNotifications: jest.fn(async () => undefined),
}));

import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { DEFAULT_APP_SETTINGS } from '../domain/types';
import type { AppSettings, DailyLog } from '../domain/types';
import { cancelAllCycleNotifications } from '../notifications/notifications';
import { cycleDataRepository } from '../storage/storage';
import {
  createCsvBackup,
  createJsonBackup,
  exportCsvBackup,
  exportJsonBackup,
  importJsonBackup,
  parseJsonBackup,
  resetLocalData,
  shareBackup,
} from './backup';

function makeLog(
  date: string,
  flowIntensity: DailyLog['flowIntensity'] = 'none',
  overrides: Partial<DailyLog> = {},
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
    ...overrides,
  };
}

function makeSettings(): AppSettings {
  return {
    ...DEFAULT_APP_SETTINGS,
    baselineCycleLength: 30,
    notifications: {
      ...DEFAULT_APP_SETTINGS.notifications,
      fertileWindowEnabled: true,
    },
  };
}

describe('backup', () => {
  beforeEach(async () => {
    await cycleDataRepository.clear();
    jest.clearAllMocks();
  });

  it('exports and parses validated JSON backups', async () => {
    const logs = [makeLog('2024-01-01', 'light', { notes: 'first period' })];
    const settings = makeSettings();
    await cycleDataRepository.replaceData(logs, settings);

    const output = await exportJsonBackup(cycleDataRepository);
    const parsed = parseJsonBackup(output);

    expect(parsed.schemaVersion).toBe(1);
    expect(parsed.logs).toEqual(logs);
    expect(parsed.settings).toEqual(settings);
  });

  it('escapes CSV values and includes settings data', async () => {
    const logs = [
      makeLog('2024-01-01', 'light', {
        symptoms: ['cramps', 'back pain'],
        notes: 'comma, "quote"\nnext',
      }),
    ];
    const settings = makeSettings();
    await cycleDataRepository.replaceData(logs, settings);

    const csv = await exportCsvBackup(cycleDataRepository);

    expect(csv).toContain('recordType,date,flowIntensity');
    expect(csv).toContain('cramps|back pain');
    expect(csv).toContain('"comma, ""quote""\nnext"');
    expect(csv).toContain('settings');
    expect(csv.trim().split('\r\n')).toHaveLength(3);
    expect(createCsvBackup(logs, settings)).toBe(csv);
  });

  it('merges logs by date with imported logs taking precedence', async () => {
    await cycleDataRepository.replaceData(
      [
        makeLog('2024-01-01', 'light', { notes: 'old' }),
        makeLog('2024-01-02', 'none'),
      ],
      DEFAULT_APP_SETTINGS,
    );
    const settings = makeSettings();
    const input = createJsonBackup(
      [
        makeLog('2024-01-01', 'heavy', { notes: 'imported' }),
        makeLog('2024-01-03', 'medium'),
      ],
      settings,
    );

    const result = await importJsonBackup(
      cycleDataRepository,
      input,
      'merge',
    );

    expect(result).toEqual({
      mode: 'merge',
      importedLogCount: 2,
      totalLogCount: 3,
    });
    expect(await cycleDataRepository.getLog('2024-01-01')).toMatchObject({
      flowIntensity: 'heavy',
      notes: 'imported',
    });
    expect((await cycleDataRepository.listLogs()).map((log) => log.date)).toEqual([
      '2024-01-01',
      '2024-01-02',
      '2024-01-03',
    ]);
    expect(await cycleDataRepository.getSettings()).toEqual(settings);
  });

  it('replaces all logs and settings in replace mode', async () => {
    await cycleDataRepository.replaceData(
      [makeLog('2024-01-01', 'light')],
      DEFAULT_APP_SETTINGS,
    );
    const settings = makeSettings();
    const input = createJsonBackup([makeLog('2024-02-01', 'medium')], settings);

    const result = await importJsonBackup(
      cycleDataRepository,
      input,
      'replace',
    );

    expect(result.totalLogCount).toBe(1);
    expect((await cycleDataRepository.listLogs()).map((log) => log.date)).toEqual([
      '2024-02-01',
    ]);
    expect(await cycleDataRepository.getSettings()).toEqual(settings);
  });

  it('accepts legacy settings with themeMode in JSON backups', () => {
    const backup = JSON.parse(
      createJsonBackup([makeLog('2024-01-01', 'light')], makeSettings()),
    );
    delete backup.settings.theme;
    backup.settings.themeMode = 'dark';

    expect(parseJsonBackup(JSON.stringify(backup)).settings.theme).toBe(
      'lavender',
    );
  });

  it('rejects malformed JSON, unsupported versions, and invalid logs', () => {
    expect(() => parseJsonBackup('{invalid')).toThrow('valid JSON');
    const validBackup = JSON.parse(
      createJsonBackup([makeLog('2024-01-01', 'light')], makeSettings()),
    );
    expect(() =>
      parseJsonBackup(JSON.stringify({ ...validBackup, schemaVersion: 99 })),
    ).toThrow('Unsupported backup schema version');
    expect(() =>
      parseJsonBackup(
        JSON.stringify({
          ...validBackup,
          logs: [{ ...validBackup.logs[0], date: '2024-02-30' }],
        }),
      ),
    ).toThrow('valid YYYY-MM-DD');
  });

  it('writes and shares JSON and CSV backup files', async () => {
    await cycleDataRepository.replaceData(
      [makeLog('2024-01-01', 'light')],
      makeSettings(),
    );

    const jsonUri = await shareBackup(cycleDataRepository, 'json');
    const csvUri = await shareBackup(cycleDataRepository, 'csv');

    expect(jsonUri).toMatch(/\.json$/);
    expect(csvUri).toMatch(/\.csv$/);
    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(
      jsonUri,
      expect.stringContaining('"schemaVersion": 1'),
    );
    expect(Sharing.shareAsync).toHaveBeenCalledTimes(2);
  });

  it('cancels notifications and clears all local data on reset', async () => {
    await cycleDataRepository.replaceData(
      [makeLog('2024-01-01', 'light')],
      makeSettings(),
    );

    await resetLocalData(cycleDataRepository);

    expect(cancelAllCycleNotifications).toHaveBeenCalledTimes(1);
    expect(await cycleDataRepository.listLogs()).toEqual([]);
    expect(await cycleDataRepository.getSettings()).toEqual(DEFAULT_APP_SETTINGS);
  });
});
