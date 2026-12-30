import {
  addCalendarDays,
  compareCalendarDates,
  diffCalendarDays,
  maxCalendarDate,
  minCalendarDate,
  parseCalendarDate,
} from './dateUtils';
import {
  DEFAULT_CYCLE_ENGINE_SETTINGS,
  FLOW_INTENSITIES,
  PREDICTION_DISCLAIMER,
} from './types';
import type {
  CalendarDate,
  CycleEngineInput,
  CycleEngineResult,
  CyclePhase,
  CycleRecord,
  DailyLog,
  FlowIntensity,
} from './types';

const COMPLETED_CYCLE_WINDOW_SIZE = 6;
const MIN_CYCLE_LENGTH = 21;
const MAX_CYCLE_LENGTH = 35;
const MEDIAN_DEVIATION_THRESHOLD = 7;
const SLIGHT_VARIABILITY_RANGE = 7;
const IRREGULAR_VARIABILITY_RANGE = 14;
const OVULATION_DAYS_BEFORE_NEXT_PERIOD = 14;
const FERTILE_WINDOW_DAYS_BEFORE_OVULATION = 5;
const FERTILE_WINDOW_DAYS_AFTER_OVULATION = 1;

const CYCLE_STARTING_FLOWS: ReadonlySet<FlowIntensity> = new Set([
  'light',
  'medium',
  'heavy',
  'very_heavy',
]);

interface PeriodDraft {
  start: CalendarDate;
  end: CalendarDate;
  lastBleedingDate: CalendarDate | null;
  bleedingDayCount: number;
}

type CompletedCycle = CycleRecord & {
  cycleLength: number;
  nextPeriodStart: CalendarDate;
};

function createPeriod(start: CalendarDate): PeriodDraft {
  return {
    start,
    end: start,
    lastBleedingDate: null,
    bleedingDayCount: 0,
  };
}

function derivePeriods(logs: DailyLog[], mergeGapDays: number): PeriodDraft[] {
  for (const log of logs) {
    parseCalendarDate(log.date);
    if (!(FLOW_INTENSITIES as readonly string[]).includes(log.flowIntensity)) {
      throw new Error(`Unsupported flow intensity: ${log.flowIntensity}`);
    }
  }

  const sortedLogs = [...logs].sort((left, right) =>
    compareCalendarDates(left.date, right.date),
  );

  for (let index = 1; index < sortedLogs.length; index += 1) {
    if (sortedLogs[index - 1].date === sortedLogs[index].date) {
      throw new Error(`Duplicate daily log date: ${sortedLogs[index].date}`);
    }
  }

  const periods: PeriodDraft[] = [];
  let current: PeriodDraft | null = null;

  const closeCurrent = (endDate?: CalendarDate): void => {
    if (current === null) {
      return;
    }
    if (endDate && compareCalendarDates(endDate, current.end) > 0) {
      current.end = endDate;
    }
    periods.push(current);
    current = null;
  };

  for (const log of sortedLogs) {
    if (log.manualCycleStart) {
      closeCurrent();
      current = createPeriod(log.date);
    }

    if (CYCLE_STARTING_FLOWS.has(log.flowIntensity)) {
      let period: PeriodDraft | null = current;
      if (period === null) {
        period = createPeriod(log.date);
        current = period;
      }

      if (period.lastBleedingDate !== null) {
        const gapDays = diffCalendarDays(log.date, period.lastBleedingDate) - 1;
        if (gapDays > mergeGapDays) {
          closeCurrent();
          period = createPeriod(log.date);
          current = period;
        }
      }

      period.bleedingDayCount += 1;
      period.lastBleedingDate = log.date;
      if (compareCalendarDates(log.date, period.end) > 0) {
        period.end = log.date;
      }
    }

    if (log.manualPeriodEnd) {
      closeCurrent(log.date);
    }
  }

  closeCurrent();
  return periods;
}

function deriveCycles(periods: PeriodDraft[]): CycleRecord[] {
  return periods.map((period, index) => {
    const nextPeriod = periods[index + 1];
    const cycleLength = nextPeriod
      ? diffCalendarDays(nextPeriod.start, period.start)
      : null;
    return {
      periodStart: period.start,
      periodEnd: period.end,
      periodLength: diffCalendarDays(period.end, period.start) + 1,
      bleedingDayCount: period.bleedingDayCount,
      nextPeriodStart: nextPeriod ? nextPeriod.start : null,
      cycleLength,
      isComplete: nextPeriod !== undefined,
      flags: [],
    };
  });
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function calculateAverageMetrics(values: number[]) {
  if (values.length === 0) {
    throw new Error('At least one value is required to calculate averages.');
  }

  const sorted = [...values].sort((left, right) => left - right);
  const mean = sum(values) / values.length;
  const middle = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0
      ? (sorted[middle - 1] + sorted[middle]) / 2
      : sorted[middle];
  const trimmedValues = sorted.length >= 3 ? sorted.slice(1, -1) : sorted;
  const trimmedMean = sum(trimmedValues) / trimmedValues.length;
  const totalWeight = (values.length * (values.length + 1)) / 2;
  const weightedMean =
    values.reduce((total, value, index) => total + value * (index + 1), 0) /
    totalWeight;

  return {
    mean,
    median,
    trimmedMean,
    weightedMean,
  };
}

function formatMetric(value: number): string {
  return String(Math.round(value * 10) / 10);
}

function assessRegularity(
  cycleLengths: number[],
  median: number,
  usesBaseline: boolean,
) {
  if (usesBaseline || cycleLengths.length < 2) {
    return {
      classification: 'regular' as const,
      reason:
        'Not enough completed cycles to assess variability; baseline estimates are in use.',
    };
  }

  const minimum = Math.min(...cycleLengths);
  const maximum = Math.max(...cycleLengths);
  const range = maximum - minimum;
  const hasOutOfRangeCycle = cycleLengths.some(
    (length) => length < MIN_CYCLE_LENGTH || length > MAX_CYCLE_LENGTH,
  );

  if (hasOutOfRangeCycle) {
    return {
      classification: 'irregular' as const,
      reason: `At least one completed cycle is shorter than ${MIN_CYCLE_LENGTH} days or longer than ${MAX_CYCLE_LENGTH} days.`,
    };
  }

  if (range > IRREGULAR_VARIABILITY_RANGE) {
    return {
      classification: 'irregular' as const,
      reason: `Completed cycle lengths span ${range} days, exceeding the ${IRREGULAR_VARIABILITY_RANGE}-day variability threshold.`,
    };
  }

  if (range > SLIGHT_VARIABILITY_RANGE) {
    return {
      classification: 'slightly_variable' as const,
      reason: `Completed cycle lengths span ${range} days around a median of ${formatMetric(median)} days.`,
    };
  }

  return {
    classification: 'regular' as const,
    reason: `Completed cycle lengths span ${range} days around a median of ${formatMetric(median)} days.`,
  };
}

function applyCycleFlags(cycles: CycleRecord[], median: number): CycleRecord[] {
  return cycles.map((cycle) => {
    if (cycle.cycleLength === null) {
      return cycle;
    }

    const flags = [...cycle.flags];
    const length = cycle.cycleLength;

    if (length < MIN_CYCLE_LENGTH) {
      flags.push({
        type: 'short_cycle',
        message: `Completed cycle of ${length} days is shorter than ${MIN_CYCLE_LENGTH} days.`,
      });
    }

    if (length > MAX_CYCLE_LENGTH) {
      flags.push({
        type: 'long_cycle',
        message: `Completed cycle of ${length} days is longer than ${MAX_CYCLE_LENGTH} days.`,
      });
    }

    const deviation = length - median;
    if (Math.abs(deviation) > MEDIAN_DEVIATION_THRESHOLD) {
      flags.push({
        type: 'median_deviation',
        message: `Completed cycle of ${length} days deviates by ${formatMetric(Math.abs(deviation))} days from the rolling median of ${formatMetric(median)} days.`,
      });
    }

    return {
      ...cycle,
      flags,
    };
  });
}

function buildPrediction(
  cycles: CycleRecord[],
  today: CalendarDate,
  predictedCycleLength: number,
  predictedPeriodLength: number,
) {
  const latestCycle = cycles[cycles.length - 1];

  if (!latestCycle) {
    return {
      predictedNextPeriodStart: null,
      predictedCycleLength,
      predictedPeriodLength,
      ovulationDate: null,
      fertileWindow: null,
      currentCycleDay: null,
      phase: null,
      isLate: false,
      daysLate: 0,
    };
  }

  const anchor = latestCycle.periodStart;
  const predictedNextPeriodStart = addCalendarDays(anchor, predictedCycleLength);
  const rawOvulationDate = addCalendarDays(
    predictedNextPeriodStart,
    -OVULATION_DAYS_BEFORE_NEXT_PERIOD,
  );
  const ovulationDate = maxCalendarDate(rawOvulationDate, anchor);
  const fertileWindowStart = maxCalendarDate(
    addCalendarDays(
      ovulationDate,
      -FERTILE_WINDOW_DAYS_BEFORE_OVULATION,
    ),
    anchor,
  );
  const fertileWindowEnd = minCalendarDate(
    addCalendarDays(ovulationDate, FERTILE_WINDOW_DAYS_AFTER_OVULATION),
    predictedNextPeriodStart,
  );

  const basePrediction = {
    predictedNextPeriodStart,
    predictedCycleLength,
    predictedPeriodLength,
    ovulationDate,
    fertileWindow: {
      start: fertileWindowStart,
      end: fertileWindowEnd,
    },
  };

  if (compareCalendarDates(today, anchor) < 0) {
    return {
      ...basePrediction,
      currentCycleDay: null,
      phase: null,
      isLate: false,
      daysLate: 0,
    };
  }

  const currentCycleDay = diffCalendarDays(today, anchor) + 1;
  const lateDays = diffCalendarDays(today, predictedNextPeriodStart);
  const isLate = lateDays > 0;
  let phase: CyclePhase;

  if (isLate) {
    phase = 'late';
  } else if (currentCycleDay <= predictedPeriodLength) {
    phase = 'menstrual';
  } else if (compareCalendarDates(today, ovulationDate) === 0) {
    phase = 'ovulation';
  } else if (compareCalendarDates(today, ovulationDate) < 0) {
    phase = 'follicular';
  } else {
    phase = 'luteal';
  }

  return {
    ...basePrediction,
    currentCycleDay,
    phase,
    isLate,
    daysLate: isLate ? lateDays : 0,
  };
}

function assertPositiveInteger(value: number, name: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${name} must be a positive integer.`);
  }
}

function assertNonNegativeInteger(value: number, name: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a non-negative integer.`);
  }
}

export function calculateCycleMetrics({
  logs,
  today,
  settings: overrides,
}: CycleEngineInput): CycleEngineResult {
  parseCalendarDate(today);

  const settings = {
    baselineCycleLength:
      overrides?.baselineCycleLength ??
      DEFAULT_CYCLE_ENGINE_SETTINGS.baselineCycleLength,
    baselinePeriodLength:
      overrides?.baselinePeriodLength ??
      DEFAULT_CYCLE_ENGINE_SETTINGS.baselinePeriodLength,
    mergeGapDays:
      overrides?.mergeGapDays ?? DEFAULT_CYCLE_ENGINE_SETTINGS.mergeGapDays,
  };

  assertPositiveInteger(settings.baselineCycleLength, 'baselineCycleLength');
  assertPositiveInteger(settings.baselinePeriodLength, 'baselinePeriodLength');
  assertNonNegativeInteger(settings.mergeGapDays, 'mergeGapDays');

  const periods = derivePeriods(logs, settings.mergeGapDays);
  const cycles = deriveCycles(periods);
  const completedCycles = cycles.filter(
    (cycle): cycle is CompletedCycle =>
      cycle.cycleLength !== null && cycle.nextPeriodStart !== null,
  );
  const rollingCycles = completedCycles.slice(-COMPLETED_CYCLE_WINDOW_SIZE);
  const usesBaseline = rollingCycles.length < 2;
  const cycleValues = usesBaseline
    ? [settings.baselineCycleLength]
    : rollingCycles.map((cycle) => cycle.cycleLength);
  const periodValues = usesBaseline
    ? [settings.baselinePeriodLength]
    : rollingCycles.map((cycle) => cycle.periodLength);
  const cycleMetrics = calculateAverageMetrics(cycleValues);
  const periodMetrics = calculateAverageMetrics(periodValues);
  const predictedCycleLength = Math.max(1, Math.round(cycleMetrics.median));
  const predictedPeriodLength = Math.max(1, Math.round(periodMetrics.median));

  const statistics = {
    cycle: cycleMetrics,
    period: periodMetrics,
    completedCycleCount: completedCycles.length,
    cyclesUsed: usesBaseline ? 0 : rollingCycles.length,
    usesBaseline,
  };
  const flaggedCycles = applyCycleFlags(cycles, cycleMetrics.median);
  const regularity = assessRegularity(
    rollingCycles.map((cycle) => cycle.cycleLength),
    cycleMetrics.median,
    usesBaseline,
  );
  const prediction = buildPrediction(
    flaggedCycles,
    today,
    predictedCycleLength,
    predictedPeriodLength,
  );

  return {
    cycles: flaggedCycles,
    statistics,
    regularity,
    prediction,
    disclaimer: PREDICTION_DISCLAIMER,
  };
}
