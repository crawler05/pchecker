import {
  addCalendarDays,
  getMondayBasedWeekday,
} from '../domain/dateUtils';
import type { CalendarDate } from '../domain/types';

export function getWeekStart(value: CalendarDate): CalendarDate {
  return addCalendarDays(value, -getMondayBasedWeekday(value));
}

export function buildWeekGrid(value: CalendarDate): CalendarDate[] {
  const start = getWeekStart(value);
  return Array.from({ length: 7 }, (_, index) =>
    addCalendarDays(start, index),
  );
}

export function shiftCalendarWeek(
  value: CalendarDate,
  delta: number,
): CalendarDate {
  if (!Number.isInteger(delta)) {
    throw new Error('Week delta must be an integer.');
  }
  return addCalendarDays(getWeekStart(value), delta * 7);
}
