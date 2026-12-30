export type ThemeId = 'lavender' | 'rose' | 'cocoa';

export const DEFAULT_THEME: ThemeId = 'rose';

export interface ThemeDefinition {
  bg: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  accent: string;
  accentText: string;
  text: string;
  textMuted: string;
}

export const themes: Record<ThemeId, ThemeDefinition> = {
  lavender: {
    bg: '#101014',
    surface: '#181820',
    surfaceElevated: '#1C1C24',
    border: 'rgba(255,255,255,0.06)',
    accent: '#C4B5FD',
    accentText: '#121218',
    text: '#FFFFFF',
    textMuted: '#9CA3AF',
  },
  rose: {
    bg: '#141012',
    surface: '#20181C',
    surfaceElevated: '#281E24',
    border: 'rgba(244,167,185,0.12)',
    accent: '#F4A7B9',
    accentText: '#1A1014',
    text: '#FDF2F5',
    textMuted: '#BFA5AD',
  },
  cocoa: {
    bg: '#14110F',
    surface: '#201B18',
    surfaceElevated: '#2A221E',
    border: 'rgba(212,163,115,0.12)',
    accent: '#D4A373',
    accentText: '#1A130E',
    text: '#F8F2EC',
    textMuted: '#B5A498',
  },
};

export const THEME_OPTIONS: ReadonlyArray<{
  id: ThemeId;
  label: string;
}> = [
  { id: 'rose', label: 'Pink' },
  { id: 'lavender', label: 'Lavender' },
  { id: 'cocoa', label: 'Brown' },
];

export function isThemeId(value: unknown): value is ThemeId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(themes, value)
  );
}
