import { DEFAULT_THEME } from '../theme/themes';
import type { ThemeId } from '../theme/themes';

export type CalendarDate = string;

export const FLOW_INTENSITIES = [
  'none',
  'spotting',
  'light',
  'medium',
  'heavy',
  'very_heavy',
] as const;

export type FlowIntensity = (typeof FLOW_INTENSITIES)[number];
export type Symptom = string;
export type Mood = string;
export type Discharge = string;
export type EnergyLevel = number;
export type Intimacy = string;

export interface DailyLog {
  date: CalendarDate;
  flowIntensity: FlowIntensity;
  symptoms: Symptom[];
  moods: Mood[];
  discharge: Discharge | null;
  energyLevel: EnergyLevel | null;
  intimacy: Intimacy | null;
  notes: string;
  manualCycleStart?: boolean;
  manualPeriodEnd?: boolean;
}

export interface CycleEngineSettings {
  baselineCycleLength: number;
  baselinePeriodLength: number;
  mergeGapDays: number;
}

export const DEFAULT_CYCLE_ENGINE_SETTINGS: CycleEngineSettings = {
  baselineCycleLength: 28,
  baselinePeriodLength: 5,
  mergeGapDays: 2,
};

export interface NotificationSettings {
  upcomingPeriodEnabled: boolean;
  upcomingPeriodDaysBefore: number;
  fertileWindowEnabled: boolean;
  lateCheckInEnabled: boolean;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  upcomingPeriodEnabled: true,
  upcomingPeriodDaysBefore: 1,
  fertileWindowEnabled: false,
  lateCheckInEnabled: true,
};

export interface AppSettings extends CycleEngineSettings {
  theme: ThemeId;
  onboardingCompleted: boolean;
  appLockEnabled: boolean;
  notifications: NotificationSettings;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  ...DEFAULT_CYCLE_ENGINE_SETTINGS,
  theme: DEFAULT_THEME,
  onboardingCompleted: false,
  appLockEnabled: false,
  notifications: DEFAULT_NOTIFICATION_SETTINGS,
};

export type CyclePhase =
  | 'menstrual'
  | 'follicular'
  | 'ovulation'
  | 'luteal'
  | 'late';

export type CycleRegularity = 'regular' | 'slightly_variable' | 'irregular';

export type CycleFlagType = 'short_cycle' | 'long_cycle' | 'median_deviation';

export interface CycleFlag {
  type: CycleFlagType;
  message: string;
}

export interface CycleRecord {
  periodStart: CalendarDate;
  periodEnd: CalendarDate;
  periodLength: number;
  bleedingDayCount: number;
  nextPeriodStart: CalendarDate | null;
  cycleLength: number | null;
  isComplete: boolean;
  flags: CycleFlag[];
}

export interface AverageMetrics {
  mean: number;
  median: number;
  trimmedMean: number;
  weightedMean: number;
}

export interface CycleStatistics {
  cycle: AverageMetrics;
  period: AverageMetrics;
  completedCycleCount: number;
  cyclesUsed: number;
  usesBaseline: boolean;
}

export interface RegularityAssessment {
  classification: CycleRegularity;
  reason: string;
}

export interface FertileWindow {
  start: CalendarDate;
  end: CalendarDate;
}

export interface CyclePrediction {
  predictedNextPeriodStart: CalendarDate | null;
  predictedCycleLength: number;
  predictedPeriodLength: number;
  ovulationDate: CalendarDate | null;
  fertileWindow: FertileWindow | null;
  currentCycleDay: number | null;
  phase: CyclePhase | null;
  isLate: boolean;
  daysLate: number;
}

export interface CycleEngineInput {
  logs: DailyLog[];
  today: CalendarDate;
  settings?: Partial<CycleEngineSettings>;
}

export interface CycleEngineResult {
  cycles: CycleRecord[];
  statistics: CycleStatistics;
  regularity: RegularityAssessment;
  prediction: CyclePrediction;
  disclaimer: string;
}

export const PREDICTION_DISCLAIMER =
  'All predictions are estimates for informational purposes only and are not medical advice or contraception.';
