import {
  createEmptyDailyLog,
  createManualCycleStartLog,
  toggleItem,
} from './dailyLog';

describe('daily log utilities', () => {
  it('creates an editable manual cycle start without inventing flow', () => {
    const log = createManualCycleStartLog('2024-01-01');

    expect(log.date).toBe('2024-01-01');
    expect(log.flowIntensity).toBe('none');
    expect(log.manualCycleStart).toBe(true);
    expect(log.manualPeriodEnd).toBe(false);
  });

  it('creates empty logs and toggles selected items', () => {
    expect(createEmptyDailyLog('2024-01-01').manualCycleStart).toBe(false);
    expect(toggleItem([], 'Cramps')).toEqual(['Cramps']);
    expect(toggleItem(['Cramps'], 'Cramps')).toEqual([]);
  });
});
