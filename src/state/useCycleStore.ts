import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { calculateCycleMetrics } from '../domain/cycleEngine';
import { getLocalCalendarDate } from '../domain/dateUtils';
import { DEFAULT_APP_SETTINGS } from '../domain/types';
import type {
  AppSettings,
  CalendarDate,
  CycleEngineResult,
  CyclePrediction,
  DailyLog,
} from '../domain/types';
import { syncCycleNotifications } from '../notifications/notifications';
import { cycleDataRepository } from '../storage/storage';
import type { CycleDataRepository } from '../storage/storage';

export interface UseCycleStoreOptions {
  repository?: CycleDataRepository;
  today?: CalendarDate;
}

export interface UseCycleStoreResult {
  logs: DailyLog[];
  settings: AppSettings;
  today: CalendarDate;
  metrics: CycleEngineResult;
  prediction: CyclePrediction;
  isLoading: boolean;
  error: Error | null;
  refresh(): Promise<void>;
  saveLog(log: DailyLog): Promise<void>;
  deleteLog(date: CalendarDate): Promise<void>;
  updateSettings(
    settings: AppSettings,
    options?: { showLoading?: boolean },
  ): Promise<void>;
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function initialSettings(): AppSettings {
  return {
    ...DEFAULT_APP_SETTINGS,
    notifications: { ...DEFAULT_APP_SETTINGS.notifications },
  };
}

export function useCycleStore(
  options: UseCycleStoreOptions = {},
): UseCycleStoreResult {
  const repository = options.repository ?? cycleDataRepository;
  const mountedRef = useRef(true);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [settings, setSettings] = useState<AppSettings>(initialSettings);
  const [currentToday, setCurrentToday] = useState<CalendarDate>(() =>
    getLocalCalendarDate(),
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const today = options.today ?? currentToday;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refresh = useCallback(async (showLoading = true) => {
    if (mountedRef.current && showLoading) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const [storedLogs, storedSettings] = await Promise.all([
        repository.listLogs(),
        repository.getSettings(),
      ]);
      if (mountedRef.current) {
        setLogs(storedLogs);
        setSettings(storedSettings);
      }
    } catch (refreshError) {
      if (mountedRef.current) {
        setError(toError(refreshError));
      }
    } finally {
      if (mountedRef.current && showLoading) {
        setIsLoading(false);
      }
    }
  }, [repository]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setCurrentToday(getLocalCalendarDate());
      }
    });
    return () => subscription.remove();
  }, []);

  const metrics = useMemo(
    () => calculateCycleMetrics({ logs, today, settings }),
    [logs, today, settings],
  );

  useEffect(() => {
    if (isLoading || error !== null) {
      return;
    }
    let cancelled = false;
    void syncCycleNotifications(
      metrics.prediction,
      settings.notifications,
    ).catch((notificationError: unknown) => {
      if (!cancelled && mountedRef.current) {
        setError(toError(notificationError));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [error, isLoading, metrics.prediction, settings.notifications]);

  const saveLog = useCallback(
    async (log: DailyLog) => {
      try {
        await repository.saveLog(log);
      } catch (saveError) {
        const normalized = toError(saveError);
        if (mountedRef.current) {
          setError(normalized);
        }
        throw normalized;
      }
      await refresh();
    },
    [refresh, repository],
  );

  const deleteLog = useCallback(
    async (date: CalendarDate) => {
      try {
        await repository.deleteLog(date);
      } catch (deleteError) {
        const normalized = toError(deleteError);
        if (mountedRef.current) {
          setError(normalized);
        }
        throw normalized;
      }
      await refresh();
    },
    [refresh, repository],
  );

  const updateSettings = useCallback(
    async (
      nextSettings: AppSettings,
      options?: { showLoading?: boolean },
    ) => {
      try {
        await repository.saveSettings(nextSettings);
      } catch (settingsError) {
        const normalized = toError(settingsError);
        if (mountedRef.current) {
          setError(normalized);
        }
        throw normalized;
      }
      await refresh(options?.showLoading ?? true);
    },
    [refresh, repository],
  );

  return {
    logs,
    settings,
    today,
    metrics,
    prediction: metrics.prediction,
    isLoading,
    error,
    refresh,
    saveLog,
    deleteLog,
    updateSettings,
  };
}
