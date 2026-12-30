import type { CalendarDate, DailyLog } from '../domain/types';

export function createEmptyDailyLog(date: CalendarDate): DailyLog {
  return {
    date,
    flowIntensity: 'none',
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

export function createManualCycleStartLog(date: CalendarDate): DailyLog {
  return {
    ...createEmptyDailyLog(date),
    manualCycleStart: true,
  };
}

export function toggleItem<T>(items: readonly T[], item: T): T[] {
  return items.includes(item)
    ? items.filter((existing) => existing !== item)
    : [...items, item];
}
