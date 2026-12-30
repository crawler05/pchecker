import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type {
  AppSettings,
  DailyLog,
} from '../domain/types';
import { cancelAllCycleNotifications } from '../notifications/notifications';
import {
  validateAppSettings,
  validateDailyLogs,
} from '../storage/storage';
import type { CycleDataRepository } from '../storage/storage';

export const BACKUP_SCHEMA_VERSION = 1 as const;

export type BackupFormat = 'json' | 'csv';
export type BackupImportMode = 'merge' | 'replace';

export interface JsonBackup {
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  logs: DailyLog[];
  settings: AppSettings;
}

export interface BackupImportResult {
  mode: BackupImportMode;
  importedLogCount: number;
  totalLogCount: number;
}

const CSV_HEADER =
  'recordType,date,flowIntensity,symptoms,moods,discharge,energyLevel,intimacy,notes,manualCycleStart,manualPeriodEnd,settingsJson';

type CsvValue = string | number | boolean | null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function escapeCsvValue(value: CsvValue): string {
  if (value === null) {
    return '';
  }
  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function csvRow(values: CsvValue[]): string {
  return values.map(escapeCsvValue).join(',');
}

function logToCsvRow(log: DailyLog): string {
  return csvRow([
    'log',
    log.date,
    log.flowIntensity,
    log.symptoms.join('|'),
    log.moods.join('|'),
    log.discharge,
    log.energyLevel,
    log.intimacy,
    log.notes,
    log.manualCycleStart ?? false,
    log.manualPeriodEnd ?? false,
    null,
  ]);
}

function settingsToCsvRow(settings: AppSettings): string {
  const emptyLogFields = Array<CsvValue>(10).fill(null);
  return csvRow([
    'settings',
    ...emptyLogFields,
    JSON.stringify(settings),
  ]);
}

export function createJsonBackup(
  logs: DailyLog[],
  settings: AppSettings,
): string {
  const backup: JsonBackup = {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    logs: validateDailyLogs(logs),
    settings: validateAppSettings(settings),
  };
  return `${JSON.stringify(backup, null, 2)}\n`;
}

export function parseJsonBackup(input: string): JsonBackup {
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch {
    throw new Error('Backup must contain valid JSON.');
  }
  if (!isRecord(value)) {
    throw new Error('Backup must be a JSON object.');
  }
  if (value.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new Error(`Unsupported backup schema version: ${String(value.schemaVersion)}.`);
  }
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    logs: validateDailyLogs(value.logs),
    settings: validateAppSettings(value.settings),
  };
}

export function createCsvBackup(
  logs: DailyLog[],
  settings: AppSettings,
): string {
  const validatedLogs = validateDailyLogs(logs);
  const validatedSettings = validateAppSettings(settings);
  const rows = [
    CSV_HEADER,
    ...validatedLogs.map(logToCsvRow),
    settingsToCsvRow(validatedSettings),
  ];
  return `${rows.join('\r\n')}\r\n`;
}

export async function exportJsonBackup(
  repository: CycleDataRepository,
): Promise<string> {
  const [logs, settings] = await Promise.all([
    repository.listLogs(),
    repository.getSettings(),
  ]);
  return createJsonBackup(logs, settings);
}

export async function exportCsvBackup(
  repository: CycleDataRepository,
): Promise<string> {
  const [logs, settings] = await Promise.all([
    repository.listLogs(),
    repository.getSettings(),
  ]);
  return createCsvBackup(logs, settings);
}

export async function shareBackup(
  repository: CycleDataRepository,
  format: BackupFormat,
): Promise<string> {
  if (format !== 'json' && format !== 'csv') {
    throw new Error(`Unsupported backup format: ${String(format)}.`);
  }
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('File sharing is not available on this device.');
  }
  const directory = FileSystem.cacheDirectory;
  if (!directory) {
    throw new Error('The app cache directory is unavailable.');
  }

  const content =
    format === 'json'
      ? await exportJsonBackup(repository)
      : await exportCsvBackup(repository);
  const extension = format === 'json' ? 'json' : 'csv';
  const fileUri = `${directory}pchecker-backup-${Date.now()}.${extension}`;
  await FileSystem.writeAsStringAsync(fileUri, content);
  await Sharing.shareAsync(fileUri, {
    mimeType: format === 'json' ? 'application/json' : 'text/csv',
    dialogTitle: 'Export Pchecker backup',
  });
  return fileUri;
}

export async function importJsonBackup(
  repository: CycleDataRepository,
  input: string,
  mode: BackupImportMode,
): Promise<BackupImportResult> {
  if (mode !== 'merge' && mode !== 'replace') {
    throw new Error(`Unsupported import mode: ${String(mode)}.`);
  }
  const backup = parseJsonBackup(input);

  if (mode === 'replace') {
    await repository.replaceData(backup.logs, backup.settings);
    return {
      mode,
      importedLogCount: backup.logs.length,
      totalLogCount: backup.logs.length,
    };
  }

  const existingLogs = await repository.listLogs();
  const logsByDate = new Map(existingLogs.map((log) => [log.date, log]));
  for (const log of backup.logs) {
    logsByDate.set(log.date, log);
  }
  const mergedLogs = validateDailyLogs([...logsByDate.values()]);
  await repository.replaceData(mergedLogs, backup.settings);
  return {
    mode,
    importedLogCount: backup.logs.length,
    totalLogCount: mergedLogs.length,
  };
}

export async function importJsonBackupFile(
  repository: CycleDataRepository,
  fileUri: string,
  mode: BackupImportMode,
): Promise<BackupImportResult> {
  const input = await FileSystem.readAsStringAsync(fileUri);
  return importJsonBackup(repository, input, mode);
}

export async function resetLocalData(
  repository: CycleDataRepository,
): Promise<void> {
  await cancelAllCycleNotifications();
  await repository.clear();
}
