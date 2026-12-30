import type { FlowIntensity } from '../domain/types';

export const FLOW_OPTIONS: ReadonlyArray<{
  value: FlowIntensity;
  label: string;
}> = [
  { value: 'none', label: 'None' },
  { value: 'spotting', label: 'Spotting' },
  { value: 'light', label: 'Light' },
  { value: 'medium', label: 'Medium' },
  { value: 'heavy', label: 'Heavy' },
  { value: 'very_heavy', label: 'Very heavy' },
];

export const SYMPTOM_OPTIONS = [
  'Cramps',
  'Headache',
  'Backache',
  'Bloating',
  'Acne',
  'Nausea',
  'Fatigue',
  'Breast tenderness',
  'Other',
] as const;

export const MOOD_OPTIONS = [
  'Happy',
  'Calm',
  'Irritable',
  'Anxious',
  'Sad',
  'Angry',
  'Emotional',
  'Energetic',
  'Other',
] as const;

export const DISCHARGE_OPTIONS = [
  'None',
  'Clear',
  'White',
  'Creamy',
  'Watery',
  'Other',
] as const;

export const INTIMACY_OPTIONS = ['None', 'Protected', 'Unprotected'] as const;

export const ENERGY_LEVEL_OPTIONS = [1, 2, 3, 4, 5] as const;
