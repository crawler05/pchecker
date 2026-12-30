import {
  daysInMonth,
  formatCalendarDate,
  getMondayBasedWeekday,
  parseCalendarDate,
} from '../domain/dateUtils';
import type { CalendarDate } from '../domain/types';

export function shiftCalendarMonth(
  month: CalendarDate,
  delta: number,
): CalendarDate {
  if (!Number.isInteger(delta)) {
    throw new Error('Month delta must be an integer.');
  }
  const { year, month: monthNumber } = parseCalendarDate(month);
  const monthIndex = year * 12 + monthNumber - 1 + delta;
  const shiftedYear = Math.floor(monthIndex / 12);
  const shiftedMonth = ((monthIndex % 12) + 12) % 12 + 1;
  return formatCalendarDate({
    year: shiftedYear,
    month: shiftedMonth,
    day: 1,
  });
}

export function buildMonthGrid(month: CalendarDate): Array<CalendarDate | null> {
  const { year, month: monthNumber } = parseCalendarDate(month);
  const monthStart = formatCalendarDate({ year, month: monthNumber, day: 1 });
  const leadingBlankCount = getMondayBasedWeekday(monthStart);
  const cells: Array<CalendarDate | null> = Array<CalendarDate | null>(
    leadingBlankCount,
  ).fill(null);

  for (let day = 1; day <= daysInMonth(year, monthNumber); day += 1) {
    cells.push(formatCalendarDate({ year, month: monthNumber, day }));
  }

  const trailingBlankCount = (7 - (cells.length % 7)) % 7;
  cells.push(...Array<CalendarDate | null>(trailingBlankCount).fill(null));
  return cells;
}
