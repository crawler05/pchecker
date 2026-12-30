import {
  addCalendarDays,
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

export function formatWeekRange(start: CalendarDate): string {
  const end = addCalendarDays(start, 6);
  const startParts = parseCalendarDate(start);
  const endParts = parseCalendarDate(end);
  if (startParts.year === endParts.year && startParts.month === endParts.month) {
    return `${MONTH_NAMES[startParts.month - 1]} ${startParts.day} - ${endParts.day}, ${endParts.year}`;
  }
  if (startParts.year === endParts.year) {
    return `${MONTH_NAMES[startParts.month - 1]} ${startParts.day} - ${MONTH_NAMES[endParts.month - 1]} ${endParts.day}, ${endParts.year}`;
  }
  return `${MONTH_NAMES[startParts.month - 1]} ${startParts.day}, ${startParts.year} - ${MONTH_NAMES[endParts.month - 1]} ${endParts.day}, ${endParts.year}`;
}
