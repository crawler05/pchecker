import { getMondayBasedWeekday } from '../domain/dateUtils';
import {
  formatCalendarDateLong,
  formatMonthTitle,
} from './dateFormat';
import { buildMonthGrid, shiftCalendarMonth } from './monthGrid';

describe('calendar utilities', () => {
  it('builds a leap-year February grid with complete weeks', () => {
    const cells = buildMonthGrid('2024-02-01');
    const dates = cells.filter((date): date is string => date !== null);

    expect(dates).toHaveLength(29);
    expect(cells).toHaveLength(35);
    expect(cells[3]).toBe('2024-02-01');
    expect(cells[31]).toBe('2024-02-29');
  });

  it('builds a non-leap-year February grid', () => {
    const cells = buildMonthGrid('2023-02-01');
    const dates = cells.filter((date): date is string => date !== null);

    expect(dates).toHaveLength(28);
    expect(cells).toHaveLength(35);
    expect(cells[2]).toBe('2023-02-01');
    expect(cells[29]).toBe('2023-02-28');
  });

  it('shifts months across year boundaries', () => {
    expect(shiftCalendarMonth('2024-01-01', -1)).toBe('2023-12-01');
    expect(shiftCalendarMonth('2023-12-01', 1)).toBe('2024-01-01');
    expect(shiftCalendarMonth('2024-02-01', 1)).toBe('2024-03-01');
    expect(() => shiftCalendarMonth('2024-02-01', 0.5)).toThrow(
      'Month delta must be an integer',
    );
  });

  it('aligns weekdays and formats dates for display', () => {
    expect(getMondayBasedWeekday('2024-01-01')).toBe(0);
    expect(getMondayBasedWeekday('2024-01-07')).toBe(6);
    expect(formatMonthTitle('2024-02-01')).toBe('February 2024');
    expect(formatCalendarDateLong('2024-01-01')).toBe(
      'Monday, January 1, 2024',
    );
  });
});
