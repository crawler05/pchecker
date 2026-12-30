import {
  addCalendarDays,
  compareCalendarDates,
  diffCalendarDays,
  formatCalendarDate,
  isValidCalendarDate,
  parseCalendarDate,
} from './dateUtils';

describe('dateUtils', () => {
  it('validates ISO calendar dates and leap years', () => {
    expect(isValidCalendarDate('2024-02-29')).toBe(true);
    expect(isValidCalendarDate('2023-02-29')).toBe(false);
    expect(isValidCalendarDate('2000-02-29')).toBe(true);
    expect(isValidCalendarDate('1900-02-29')).toBe(false);
    expect(isValidCalendarDate('2024-13-01')).toBe(false);
    expect(isValidCalendarDate('2024-2-29')).toBe(false);
    expect(parseCalendarDate('2024-02-29')).toEqual({
      year: 2024,
      month: 2,
      day: 29,
    });
    expect(() => parseCalendarDate('2024-02-30')).toThrow(
      'Invalid calendar date',
    );
  });

  it('adds days across leap days, months, and years', () => {
    expect(addCalendarDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addCalendarDays('2024-02-28', 2)).toBe('2024-03-01');
    expect(addCalendarDays('2023-02-28', 1)).toBe('2023-03-01');
    expect(addCalendarDays('2024-12-31', 1)).toBe('2025-01-01');
    expect(addCalendarDays('2024-03-01', -1)).toBe('2024-02-29');
  });

  it('diffs whole calendar days across leap and year boundaries', () => {
    expect(diffCalendarDays('2024-03-01', '2024-02-28')).toBe(2);
    expect(diffCalendarDays('2023-03-01', '2023-02-28')).toBe(1);
    expect(diffCalendarDays('2025-01-01', '2024-12-31')).toBe(1);
    expect(diffCalendarDays('2024-02-29', '2024-02-29')).toBe(0);
  });

  it('compares and formats calendar dates without timezone conversion', () => {
    expect(compareCalendarDates('2024-01-01', '2024-01-02')).toBe(-1);
    expect(compareCalendarDates('2024-01-02', '2024-01-01')).toBe(1);
    expect(compareCalendarDates('2024-01-01', '2024-01-01')).toBe(0);
    expect(formatCalendarDate({ year: 2024, month: 2, day: 9 })).toBe(
      '2024-02-09',
    );
  });
});
