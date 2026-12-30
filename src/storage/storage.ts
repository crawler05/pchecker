import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  compareCalendarDates,
  isValidCalendarDate,
} from '../domain/dateUtils';
import {
  DEFAULT_APP_SETTINGS,
  FLOW_INTENSITIES,
} from '../domain/types';
import type {
  AppSettings,
  CalendarDate,
  DailyLog,
  FlowIntensity,
  NotificationSettings,
} from '../domain/types';

const LOGS_STORAGE_KEY = 'pchecker.logs.v1';
const SETTINGS_STORAGE_KEY = 'pchecker.settings.v1';

export interface CycleDataRepository {
  listLogs(): Promise<DailyLog[]>;
  getLog(date: CalendarDate): Promise<DailyLog | null>;
  saveLog(log: DailyLog): Promise<void>;
  deleteLog(date: CalendarDate): Promise<void>;
  replaceLogs(logs: DailyLog[]): Promise<void>;
  replaceData(logs: DailyLog[], settings: AppSettings): Promise<void>;
  getSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<void>;
  clear(): Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function requireRecord(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`${path} must be an object.`);
  }
  return value;
}

function requireString(
  record: Record<string, unknown>,
  key: string,
  path: string,
): string {
  const value = record[key];
  if (typeof value !== 'string') {
    throw new Error(`${path}.${key} must be a string.`);
  }
  return value;
}

function requireNullableString(
  record: Record<string, unknown>,
  key: string,
  path: string,
): string | null {
  const value = record[key];
  if (value !== null && typeof value !== 'string') {
    throw new Error(`${path}.${key} must be a string or null.`);
  }
  return value;
}

function requireStringArray(
  record: Record<string, unknown>,
  key: string,
  path: string,
): string[] {
  const value = record[key];
  if (
    !Array.isArray(value) ||
    !value.every((item) => typeof item === 'string')
  ) {
    throw new Error(`${path}.${key} must be an array of strings.`);
  }
  return [...value];
}

function requireNullableNumber(
  record: Record<string, unknown>,
  key: string,
  path: string,
): number | null {
  const value = record[key];
  if (
    value !== null &&
    (typeof value !== 'number' || !Number.isFinite(value))
  ) {
    throw new Error(`${path}.${key} must be a finite number or null.`);
  }
  return value;
}

function requireBoolean(
  record: Record<string, unknown>,
  key: string,
  path: string,
): boolean {
  const value = record[key];
  if (typeof value !== 'boolean') {
    throw new Error(`${path}.${key} must be a boolean.`);
  }
  return value;
}

function requireOptionalBoolean(
  record: Record<string, unknown>,
  key: string,
  path: string,
): boolean {
  const value = record[key];
  if (value === undefined) {
    return false;
  }
  if (typeof value !== 'boolean') {
    throw new Error(`${path}.${key} must be a boolean when provided.`);
  }
  return value;
}

function requireNonNegativeInteger(
  record: Record<string, unknown>,
  key: string,
  path: string,
): number {
  const value = record[key];
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new Error(`${path}.${key} must be a non-negative integer.`);
  }
  return value;
}

function requirePositiveInteger(
  record: Record<string, unknown>,
  key: string,
  path: string,
): number {
  const value = requireNonNegativeInteger(record, key, path);
  if (value < 1) {
    throw new Error(`${path}.${key} must be a positive integer.`);
  }
  return value;
}

export function validateDailyLog(value: unknown, path = 'log'): DailyLog {
  const record = requireRecord(value, path);
  const date = requireString(record, 'date', path);
  if (!isValidCalendarDate(date)) {
    throw new Error(`${path}.date must be a valid YYYY-MM-DD calendar date.`);
  }

  const flowIntensity = requireString(record, 'flowIntensity', path);
  if (!(FLOW_INTENSITIES as readonly string[]).includes(flowIntensity)) {
    throw new Error(`${path}.flowIntensity is not supported.`);
  }

  return {
    date,
    flowIntensity: flowIntensity as FlowIntensity,
    symptoms: requireStringArray(record, 'symptoms', path),
    moods: requireStringArray(record, 'moods', path),
    discharge: requireNullableString(record, 'discharge', path),
    energyLevel: requireNullableNumber(record, 'energyLevel', path),
    intimacy: requireNullableString(record, 'intimacy', path),
    notes: requireString(record, 'notes', path),
    manualCycleStart: requireOptionalBoolean(
      record,
      'manualCycleStart',
      path,
    ),
    manualPeriodEnd: requireOptionalBoolean(record, 'manualPeriodEnd', path),
  };
}

export function validateDailyLogs(value: unknown): DailyLog[] {
  if (!Array.isArray(value)) {
    throw new Error('logs must be an array.');
  }
  const logs = value.map((item, index) =>
    validateDailyLog(item, `logs[${index}]`),
  );
  logs.sort((left, right) => compareCalendarDates(left.date, right.date));
  for (let index = 1; index < logs.length; index += 1) {
    if (logs[index - 1].date === logs[index].date) {
      throw new Error(`logs contains duplicate date ${logs[index].date}.`);
    }
  }
  return logs;
}

export function validateNotificationSettings(
  value: unknown,
  path = 'notifications',
): NotificationSettings {
  const record = requireRecord(value, path);
  return {
    upcomingPeriodEnabled: requireBoolean(
      record,
      'upcomingPeriodEnabled',
      path,
    ),
    upcomingPeriodDaysBefore: requireNonNegativeInteger(
      record,
      'upcomingPeriodDaysBefore',
      path,
    ),
    fertileWindowEnabled: requireBoolean(
      record,
      'fertileWindowEnabled',
      path,
    ),
    lateCheckInEnabled: requireBoolean(record, 'lateCheckInEnabled', path),
  };
}

export function validateAppSettings(value: unknown): AppSettings {
  const record = requireRecord(value, 'settings');
  const themeMode = record.themeMode;
  if (
    themeMode !== undefined &&
    themeMode !== 'system' &&
    themeMode !== 'light' &&
    themeMode !== 'dark'
  ) {
    throw new Error('settings.themeMode is not supported.');
  }
  return {
    baselineCycleLength: requirePositiveInteger(
      record,
      'baselineCycleLength',
      'settings',
    ),
    baselinePeriodLength: requirePositiveInteger(
      record,
      'baselinePeriodLength',
      'settings',
    ),
    mergeGapDays: requireNonNegativeInteger(
      record,
      'mergeGapDays',
      'settings',
    ),
    themeMode: themeMode ?? 'system',
    onboardingCompleted: requireOptionalBoolean(
      record,
      'onboardingCompleted',
      'settings',
    ),
    appLockEnabled: requireOptionalBoolean(record, 'appLockEnabled', 'settings'),
    notifications: validateNotificationSettings(record.notifications),
  };
}

function defaultAppSettings(): AppSettings {
  return {
    ...DEFAULT_APP_SETTINGS,
    notifications: { ...DEFAULT_APP_SETTINGS.notifications },
  };
}

let mutationQueue: Promise<void> = Promise.resolve();

function enqueueMutation<T>(operation: () => Promise<T>): Promise<T> {
  const result = mutationQueue.then(operation, operation);
  mutationQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

async function readLogsUnlocked(): Promise<DailyLog[]> {
  const raw = await AsyncStorage.getItem(LOGS_STORAGE_KEY);
  if (raw === null) {
    return [];
  }
  try {
    return validateDailyLogs(JSON.parse(raw));
  } catch (error) {
    throw new Error(`Stored daily logs are invalid: ${errorMessage(error)}`);
  }
}

async function writeLogsUnlocked(logs: DailyLog[]): Promise<void> {
  const validated = validateDailyLogs(logs);
  await AsyncStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(validated));
}

async function readSettingsUnlocked(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
  if (raw === null) {
    return defaultAppSettings();
  }
  try {
    return validateAppSettings(JSON.parse(raw));
  } catch (error) {
    throw new Error(`Stored settings are invalid: ${errorMessage(error)}`);
  }
}

async function writeSettingsUnlocked(settings: AppSettings): Promise<void> {
  const validated = validateAppSettings(settings);
  await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(validated));
}

export const cycleDataRepository: CycleDataRepository = {
  async listLogs() {
    await mutationQueue;
    return readLogsUnlocked();
  },

  async getLog(date) {
    await mutationQueue;
    const logs = await readLogsUnlocked();
    return logs.find((log) => log.date === date) ?? null;
  },

  saveLog(log) {
    const validated = validateDailyLog(log);
    return enqueueMutation(async () => {
      const logs = await readLogsUnlocked();
      const withoutExisting = logs.filter((item) => item.date !== validated.date);
      await writeLogsUnlocked([...withoutExisting, validated]);
    });
  },

  deleteLog(date) {
    return enqueueMutation(async () => {
      const logs = await readLogsUnlocked();
      await writeLogsUnlocked(logs.filter((log) => log.date !== date));
    });
  },

  replaceLogs(logs) {
    const validated = validateDailyLogs(logs);
    return enqueueMutation(() => writeLogsUnlocked(validated));
  },

  replaceData(logs, settings) {
    const validatedLogs = validateDailyLogs(logs);
    const validatedSettings = validateAppSettings(settings);
    return enqueueMutation(async () => {
      await writeLogsUnlocked(validatedLogs);
      await writeSettingsUnlocked(validatedSettings);
    });
  },

  async getSettings() {
    await mutationQueue;
    return readSettingsUnlocked();
  },

  saveSettings(settings) {
    const validated = validateAppSettings(settings);
    return enqueueMutation(() =>
      AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(validated)),
    );
  },

  clear() {
    return enqueueMutation(() => AsyncStorage.clear());
  },
};
