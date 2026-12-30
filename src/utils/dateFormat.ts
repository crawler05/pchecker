import {
  getMondayBasedWeekday,
  parseCalendarDate,
} from '../domain/dateUtils';
import type { CalendarDate } from '../domain/types';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const WEEKDAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export function formatMonthTitle(month: CalendarDate): string {
  const { year, month: monthNumber } = parseCalendarDate(month);
  return `${MONTH_NAMES[monthNumber - 1]} ${year}`;
}

export function formatCalendarDateLong(value: CalendarDate): string {
  const { year, month, day } = parseCalendarDate(value);
  const weekday = WEEKDAY_NAMES[getMondayBasedWeekday(value)];
  return `${weekday}, ${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}
