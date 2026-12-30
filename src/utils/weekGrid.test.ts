import { formatWeekRange } from './dateFormat';
import {
  buildWeekGrid,
  getWeekStart,
  shiftCalendarWeek,
} from './weekGrid';

describe('week calendar utilities', () => {
  it('starts weeks on Monday and returns seven calendar days', () => {
    expect(getWeekStart('2024-01-07')).toBe('2024-01-01');
    expect(buildWeekGrid('2024-01-03')).toEqual([
      '2024-01-01',
      '2024-01-02',
      '2024-01-03',
      '2024-01-04',
      '2024-01-05',
      '2024-01-06',
      '2024-01-07',
    ]);
  });

  it('moves weeks across month and year boundaries', () => {
    expect(shiftCalendarWeek('2024-01-03', 1)).toBe('2024-01-08');
    expect(shiftCalendarWeek('2024-01-03', -1)).toBe('2023-12-25');
    expect(buildWeekGrid('2024-03-01')).toEqual([
      '2024-02-26',
      '2024-02-27',
      '2024-02-28',
      '2024-02-29',
      '2024-03-01',
      '2024-03-02',
      '2024-03-03',
    ]);
  });

  it('formats week ranges within and across months', () => {
    expect(formatWeekRange('2024-01-01')).toBe('January 1 - 7, 2024');
    expect(formatWeekRange('2024-02-26')).toBe(
      'February 26 - March 3, 2024',
    );
  });

  it('rejects fractional week navigation', () => {
    expect(() => shiftCalendarWeek('2024-01-03', 0.5)).toThrow(
      'Week delta must be an integer',
    );
  });
});
