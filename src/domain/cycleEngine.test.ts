import { addCalendarDays } from './dateUtils';
import { calculateCycleMetrics } from './cycleEngine';
import type { DailyLog, FlowIntensity } from './types';

function makeLog(
  date: string,
  flowIntensity: FlowIntensity = 'none',
  overrides: Partial<DailyLog> = {},
): DailyLog {
  return {
    date,
    flowIntensity,
    symptoms: [],
    moods: [],
    discharge: null,
    energyLevel: null,
    intimacy: null,
    notes: '',
    ...overrides,
  };
}

function makePeriod(
  start: string,
  length: number,
  flowIntensity: FlowIntensity = 'medium',
): DailyLog[] {
  return Array.from({ length }, (_, index) =>
    makeLog(addCalendarDays(start, index), flowIntensity),
  );
}

function sortLogs(logs: DailyLog[]): DailyLog[] {
  return [...logs].sort((left, right) => left.date.localeCompare(right.date));
}

function makeRegularLogs(
  cycleLengths: number[],
  periodLength = 5,
  initialStart = '2024-01-01',
): DailyLog[] {
  const logs: DailyLog[] = [];
  let start = initialStart;

  for (const cycleLength of cycleLengths) {
    logs.push(...makePeriod(start, periodLength));
    start = addCalendarDays(start, cycleLength);
  }

  logs.push(...makePeriod(start, periodLength));
  return sortLogs(logs);
}

describe('calculateCycleMetrics', () => {
  it('returns baseline estimates and empty predictions for minimal data', () => {
    const result = calculateCycleMetrics({ logs: [], today: '2024-01-01' });

    expect(result.cycles).toEqual([]);
    expect(result.statistics.usesBaseline).toBe(true);
    expect(result.statistics.cyclesUsed).toBe(0);
    expect(result.prediction.predictedCycleLength).toBe(28);
    expect(result.prediction.predictedPeriodLength).toBe(5);
    expect(result.prediction.predictedNextPeriodStart).toBeNull();
    expect(result.prediction.currentCycleDay).toBeNull();
    expect(result.prediction.phase).toBeNull();
    expect(result.prediction.isLate).toBe(false);
    expect(result.regularity.classification).toBe('regular');
    expect(result.regularity.reason).toContain('Not enough completed cycles');
    expect(result.disclaimer).toContain('not medical advice or contraception');
  });

  it('uses configured baseline lengths before two completed cycles exist', () => {
    const result = calculateCycleMetrics({
      logs: makeRegularLogs([35], 6),
      today: '2024-02-10',
      settings: {
        baselineCycleLength: 30,
        baselinePeriodLength: 4,
      },
    });

    expect(result.statistics.completedCycleCount).toBe(1);
    expect(result.statistics.usesBaseline).toBe(true);
    expect(result.statistics.cyclesUsed).toBe(0);
    expect(result.statistics.cycle.mean).toBe(30);
    expect(result.statistics.period.mean).toBe(4);
    expect(result.prediction.predictedCycleLength).toBe(30);
    expect(result.prediction.predictedPeriodLength).toBe(4);
  });

  it('derives regular completed cycles and current cycle status', () => {
    const cycleLengths = [28, 28, 28, 28, 28, 28, 28];
    const logs = makeRegularLogs(cycleLengths);
    const currentStart = addCalendarDays(
      '2024-01-01',
      cycleLengths.reduce((total, length) => total + length, 0),
    );
    const result = calculateCycleMetrics({
      logs,
      today: addCalendarDays(currentStart, 10),
    });

    expect(result.cycles).toHaveLength(8);
    expect(result.statistics.completedCycleCount).toBe(7);
    expect(result.statistics.cyclesUsed).toBe(6);
    expect(result.statistics.usesBaseline).toBe(false);
    expect(result.statistics.cycle.mean).toBe(28);
    expect(result.statistics.cycle.median).toBe(28);
    expect(result.statistics.cycle.trimmedMean).toBe(28);
    expect(result.statistics.cycle.weightedMean).toBe(28);
    expect(result.prediction.predictedCycleLength).toBe(28);
    expect(result.prediction.currentCycleDay).toBe(11);
    expect(result.prediction.phase).toBe('follicular');
    expect(result.regularity.classification).toBe('regular');
    expect(
      result.cycles
        .filter((cycle) => cycle.isComplete)
        .every((cycle) => cycle.flags.length === 0),
    ).toBe(true);
  });

  it('uses only the last six completed cycles for prediction statistics', () => {
    const cycleLengths = [40, 28, 28, 28, 28, 28, 28];
    const logs = makeRegularLogs(cycleLengths);
    const currentStart = addCalendarDays(
      '2024-01-01',
      cycleLengths.reduce((total, length) => total + length, 0),
    );
    const result = calculateCycleMetrics({ logs, today: currentStart });

    expect(result.statistics.completedCycleCount).toBe(7);
    expect(result.statistics.cyclesUsed).toBe(6);
    expect(result.statistics.cycle.mean).toBe(28);
    expect(result.statistics.cycle.median).toBe(28);
    expect(result.prediction.predictedCycleLength).toBe(28);
    expect(result.regularity.classification).toBe('regular');
    expect(result.cycles[0].flags.map((flag) => flag.type)).toContain(
      'long_cycle',
    );
  });

  it('calculates mean, median, trimmed, and recency-weighted averages', () => {
    const logs = makeRegularLogs([20, 40, 28, 29]);
    const currentStart = addCalendarDays('2024-01-01', 117);
    const result = calculateCycleMetrics({ logs, today: currentStart });

    expect(result.statistics.completedCycleCount).toBe(4);
    expect(result.statistics.cyclesUsed).toBe(4);
    expect(result.statistics.cycle.mean).toBeCloseTo(29.25);
    expect(result.statistics.cycle.median).toBeCloseTo(28.5);
    expect(result.statistics.cycle.trimmedMean).toBeCloseTo(28.5);
    expect(result.statistics.cycle.weightedMean).toBeCloseTo(30);
    expect(result.prediction.predictedCycleLength).toBe(29);
    expect(result.cycles[0].flags.map((flag) => flag.type)).toEqual(
      expect.arrayContaining(['short_cycle', 'median_deviation']),
    );
    expect(result.cycles[1].flags.map((flag) => flag.type)).toEqual(
      expect.arrayContaining(['long_cycle', 'median_deviation']),
    );
    expect(result.cycles[2].flags).toEqual([]);
    expect(result.cycles[3].flags).toEqual([]);
    expect(result.regularity.classification).toBe('irregular');
  });

  it('classifies slightly variable cycles without out-of-range lengths', () => {
    const logs = makeRegularLogs([26, 28, 34]);
    const currentStart = addCalendarDays('2024-01-01', 88);
    const result = calculateCycleMetrics({ logs, today: currentStart });

    expect(result.statistics.cycle.median).toBe(28);
    expect(result.prediction.predictedCycleLength).toBe(28);
    expect(result.regularity.classification).toBe('slightly_variable');
    expect(result.regularity.reason).toContain('span 8 days');
    expect(
      result.cycles.every((cycle) => cycle.flags.length === 0),
    ).toBe(true);
  });

  it('merges bleeding separated by the configured short gap', () => {
    const logs = [
      makeLog('2024-01-01', 'light'),
      makeLog('2024-01-02', 'medium'),
      makeLog('2024-01-05', 'heavy'),
    ];
    const merged = calculateCycleMetrics({ logs, today: '2024-01-10' });

    expect(merged.cycles).toHaveLength(1);
    expect(merged.cycles[0]).toMatchObject({
      periodStart: '2024-01-01',
      periodEnd: '2024-01-05',
      periodLength: 5,
      bleedingDayCount: 3,
      isComplete: false,
    });

    const split = calculateCycleMetrics({
      logs,
      today: '2024-01-10',
      settings: { mergeGapDays: 1 },
    });

    expect(split.cycles).toHaveLength(2);
    expect(split.cycles[0]).toMatchObject({
      periodStart: '2024-01-01',
      periodEnd: '2024-01-02',
      periodLength: 2,
      cycleLength: 4,
      isComplete: true,
    });
    expect(split.cycles[1]).toMatchObject({
      periodStart: '2024-01-05',
      periodEnd: '2024-01-05',
      periodLength: 1,
      isComplete: false,
    });
  });

  it('does not start a cycle from spotting alone', () => {
    const spottingOnly = calculateCycleMetrics({
      logs: [
        makeLog('2024-01-01', 'spotting'),
        makeLog('2024-01-02', 'none'),
        makeLog('2024-01-03', 'spotting'),
      ],
      today: '2024-01-10',
    });

    expect(spottingOnly.cycles).toEqual([]);
    expect(spottingOnly.prediction.predictedNextPeriodStart).toBeNull();

    const withBleeding = calculateCycleMetrics({
      logs: sortLogs([
        makeLog('2024-01-01', 'spotting'),
        ...makePeriod('2024-01-05', 3, 'light'),
      ]),
      today: '2024-01-10',
    });

    expect(withBleeding.cycles).toHaveLength(1);
    expect(withBleeding.cycles[0]).toMatchObject({
      periodStart: '2024-01-05',
      periodEnd: '2024-01-07',
      periodLength: 3,
      bleedingDayCount: 3,
    });
  });

  it('recalculates predictions after a retroactive period is inserted', () => {
    const baseLogs = makeRegularLogs([28, 28]);
    const base = calculateCycleMetrics({ logs: baseLogs, today: '2024-03-10' });
    const insertedLogs = sortLogs([
      ...baseLogs,
      ...makePeriod('2024-02-10', 3, 'light'),
    ]);
    const inserted = calculateCycleMetrics({
      logs: insertedLogs,
      today: '2024-03-10',
    });

    expect(base.cycles).toHaveLength(3);
    expect(base.statistics.cycle.median).toBe(28);
    expect(inserted.cycles).toHaveLength(4);
    expect(inserted.statistics.completedCycleCount).toBe(3);
    expect(inserted.statistics.cycle.median).toBe(16);
    expect(inserted.prediction.predictedCycleLength).toBe(16);
    expect(inserted.regularity.classification).toBe('irregular');

    const reverted = calculateCycleMetrics({
      logs: baseLogs,
      today: '2024-03-10',
    });
    expect(reverted).toEqual(base);
  });

  it('recalculates after retroactive edits and deletions', () => {
    const logs = makeRegularLogs([28, 28]);
    const editedLogs = logs.map((log) =>
      log.date === '2024-01-29'
        ? { ...log, flowIntensity: 'none' as const }
        : log,
    );
    const edited = calculateCycleMetrics({
      logs: editedLogs,
      today: '2024-03-10',
    });

    expect(edited.cycles[0].nextPeriodStart).toBe('2024-01-30');
    expect(edited.cycles.map((cycle) => cycle.cycleLength)).toEqual([
      29, 27, null,
    ]);

    const deletedLogs = logs.filter(
      (log) => log.date < '2024-01-29' || log.date > '2024-02-02',
    );
    const deleted = calculateCycleMetrics({
      logs: deletedLogs,
      today: '2024-03-10',
    });

    expect(deleted.cycles).toHaveLength(2);
    expect(deleted.cycles[0].cycleLength).toBe(56);
    expect(deleted.statistics.completedCycleCount).toBe(1);
    expect(deleted.statistics.usesBaseline).toBe(true);
    expect(deleted.prediction.predictedCycleLength).toBe(28);
  });

  it('handles leap-year cycle and period boundaries', () => {
    const cycleLogs = makeRegularLogs([28], 5, '2024-02-01');
    const cycleResult = calculateCycleMetrics({
      logs: cycleLogs,
      today: '2024-02-29',
    });

    expect(cycleResult.cycles[0]).toMatchObject({
      periodStart: '2024-02-01',
      nextPeriodStart: '2024-02-29',
      cycleLength: 28,
    });

    const periodResult = calculateCycleMetrics({
      logs: makePeriod('2024-02-27', 5),
      today: '2024-03-05',
    });

    expect(periodResult.cycles[0]).toMatchObject({
      periodStart: '2024-02-27',
      periodEnd: '2024-03-02',
      periodLength: 5,
      bleedingDayCount: 5,
    });
  });

  it('marks late state with exact days and preserves the anchor date', () => {
    const logs = makePeriod('2024-01-01', 5);
    const onPredictedDate = calculateCycleMetrics({
      logs,
      today: '2024-01-29',
    });

    expect(onPredictedDate.prediction.predictedNextPeriodStart).toBe(
      '2024-01-29',
    );
    expect(onPredictedDate.prediction.isLate).toBe(false);
    expect(onPredictedDate.prediction.daysLate).toBe(0);
    expect(onPredictedDate.prediction.currentCycleDay).toBe(29);

    const late = calculateCycleMetrics({ logs, today: '2024-02-05' });

    expect(late.prediction.predictedNextPeriodStart).toBe('2024-01-29');
    expect(late.prediction.isLate).toBe(true);
    expect(late.prediction.daysLate).toBe(7);
    expect(late.prediction.currentCycleDay).toBe(36);
    expect(late.prediction.phase).toBe('late');

    const withNewPeriod = calculateCycleMetrics({
      logs: sortLogs([...logs, ...makePeriod('2024-01-29', 5)]),
      today: '2024-01-30',
    });

    expect(withNewPeriod.prediction.isLate).toBe(false);
    expect(withNewPeriod.prediction.currentCycleDay).toBe(2);
    expect(withNewPeriod.prediction.phase).toBe('menstrual');
    expect(withNewPeriod.prediction.predictedNextPeriodStart).toBe(
      '2024-02-26',
    );
  });

  it('estimates ovulation, the fertile window, and cycle phases', () => {
    const logs = makePeriod('2024-01-01', 5);
    const ovulation = calculateCycleMetrics({
      logs,
      today: '2024-01-15',
    });

    expect(ovulation.prediction.predictedNextPeriodStart).toBe('2024-01-29');
    expect(ovulation.prediction.ovulationDate).toBe('2024-01-15');
    expect(ovulation.prediction.fertileWindow).toEqual({
      start: '2024-01-10',
      end: '2024-01-16',
    });
    expect(ovulation.prediction.currentCycleDay).toBe(15);
    expect(ovulation.prediction.phase).toBe('ovulation');

    expect(
      calculateCycleMetrics({ logs, today: '2024-01-03' }).prediction.phase,
    ).toBe('menstrual');
    expect(
      calculateCycleMetrics({ logs, today: '2024-01-10' }).prediction.phase,
    ).toBe('follicular');
    expect(
      calculateCycleMetrics({ logs, today: '2024-01-18' }).prediction.phase,
    ).toBe('luteal');
  });

  it('clamps ovulation and the fertile window to the cycle start', () => {
    const result = calculateCycleMetrics({
      logs: makePeriod('2024-01-10', 2),
      today: '2024-01-10',
      settings: {
        baselineCycleLength: 10,
        baselinePeriodLength: 2,
      },
    });

    expect(result.prediction.predictedNextPeriodStart).toBe('2024-01-20');
    expect(result.prediction.ovulationDate).toBe('2024-01-10');
    expect(result.prediction.fertileWindow).toEqual({
      start: '2024-01-10',
      end: '2024-01-11',
    });
  });

  it('honors manual cycle start and period end overrides', () => {
    const result = calculateCycleMetrics({
      logs: [
        makeLog('2024-01-01', 'none', { manualCycleStart: true }),
        makeLog('2024-01-03', 'none', { manualPeriodEnd: true }),
      ],
      today: '2024-01-03',
    });

    expect(result.cycles).toHaveLength(1);
    expect(result.cycles[0]).toMatchObject({
      periodStart: '2024-01-01',
      periodEnd: '2024-01-03',
      periodLength: 3,
      bleedingDayCount: 0,
      isComplete: false,
    });
  });

  it('validates duplicate dates, invalid dates, and settings', () => {
    expect(() =>
      calculateCycleMetrics({
        logs: [
          makeLog('2024-01-01', 'light'),
          makeLog('2024-01-01', 'heavy'),
        ],
        today: '2024-01-02',
      }),
    ).toThrow('Duplicate daily log date');

    expect(() =>
      calculateCycleMetrics({ logs: [], today: '2024-02-30' }),
    ).toThrow('Invalid calendar date');

    expect(() =>
      calculateCycleMetrics({
        logs: [],
        today: '2024-01-01',
        settings: { mergeGapDays: -1 },
      }),
    ).toThrow('non-negative integer');
  });
});
