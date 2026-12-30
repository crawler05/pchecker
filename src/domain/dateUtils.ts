import type { CalendarDate } from './types';

export interface CalendarDateParts {
  year: number;
  month: number;
  day: number;
}

const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

function assertValidParts(parts: CalendarDateParts): void {
  const { year, month, day } = parts;
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1 ||
    year > 9999 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth(year, month)
  ) {
    throw new Error(`Invalid calendar date: ${year}-${month}-${day}`);
  }
}

export function parseCalendarDate(value: CalendarDate): CalendarDateParts {
  const match = CALENDAR_DATE_PATTERN.exec(value);
  if (!match) {
    throw new Error(`Invalid calendar date: ${value}`);
  }
  const parts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  assertValidParts(parts);
  return parts;
}

export function isValidCalendarDate(value: string): boolean {
  try {
    parseCalendarDate(value);
    return true;
  } catch {
    return false;
  }
}

export function formatCalendarDate(parts: CalendarDateParts): CalendarDate {
  assertValidParts(parts);
  const year = String(parts.year).padStart(4, '0');
  const month = String(parts.month).padStart(2, '0');
  const day = String(parts.day).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysFromCivil(year: number, month: number, day: number): number {
  const adjustedYear = year - (month <= 2 ? 1 : 0);
  const era = Math.floor(adjustedYear / 400);
  const yearOfEra = adjustedYear - era * 400;
  const adjustedMonth = month + (month > 2 ? -3 : 9);
  const dayOfYear = Math.floor((153 * adjustedMonth + 2) / 5) + day - 1;
  const dayOfEra =
    yearOfEra * 365 +
    Math.floor(yearOfEra / 4) -
    Math.floor(yearOfEra / 100) +
    dayOfYear;
  return era * 146_097 + dayOfEra - 719_468;
}

function civilFromDays(dayNumber: number): CalendarDateParts {
  const shiftedDays = dayNumber + 719_468;
  const era = Math.floor(shiftedDays / 146_097);
  const dayOfEra = shiftedDays - era * 146_097;
  const yearOfEra = Math.floor(
    (dayOfEra -
      Math.floor(dayOfEra / 1_460) +
      Math.floor(dayOfEra / 36_524) -
      Math.floor(dayOfEra / 146_096)) /
      365,
  );
  const year = yearOfEra + era * 400;
  const dayOfYear =
    dayOfEra -
    (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const adjustedMonth = Math.floor((5 * dayOfYear + 2) / 153);
  const day =
    dayOfYear - Math.floor((153 * adjustedMonth + 2) / 5) + 1;
  const month = adjustedMonth + (adjustedMonth < 10 ? 3 : -9);
  return {
    year: year + (month <= 2 ? 1 : 0),
    month,
    day,
  };
}

export function calendarDateToDayNumber(value: CalendarDate): number {
  const { year, month, day } = parseCalendarDate(value);
  return daysFromCivil(year, month, day);
}

export function dayNumberToCalendarDate(dayNumber: number): CalendarDate {
  if (!Number.isInteger(dayNumber)) {
    throw new Error(`Day number must be an integer: ${dayNumber}`);
  }
  return formatCalendarDate(civilFromDays(dayNumber));
}

export function addCalendarDays(
  value: CalendarDate,
  amount: number,
): CalendarDate {
  if (!Number.isInteger(amount)) {
    throw new Error(`Day amount must be an integer: ${amount}`);
  }
  return dayNumberToCalendarDate(calendarDateToDayNumber(value) + amount);
}

export function diffCalendarDays(
  later: CalendarDate,
  earlier: CalendarDate,
): number {
  return calendarDateToDayNumber(later) - calendarDateToDayNumber(earlier);
}

export function compareCalendarDates(
  left: CalendarDate,
  right: CalendarDate,
): number {
  const difference = calendarDateToDayNumber(left) - calendarDateToDayNumber(right);
  if (difference < 0) {
    return -1;
  }
  if (difference > 0) {
    return 1;
  }
  return 0;
}

export function minCalendarDate(
  left: CalendarDate,
  right: CalendarDate,
): CalendarDate {
  return compareCalendarDates(left, right) <= 0 ? left : right;
}

export function maxCalendarDate(
  left: CalendarDate,
  right: CalendarDate,
): CalendarDate {
  return compareCalendarDates(left, right) >= 0 ? left : right;
}

export function getLocalCalendarDate(date: Date = new Date()): CalendarDate {
  if (Number.isNaN(date.getTime())) {
    throw new Error('Cannot derive a calendar date from an invalid Date.');
  }
  return formatCalendarDate({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}

export function getMondayBasedWeekday(value: CalendarDate): number {
  return ((calendarDateToDayNumber(value) + 3) % 7 + 7) % 7;
}
