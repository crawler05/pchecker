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
    bg: '#F7F5FF',
    surface: '#FFFFFF',
    surfaceElevated: '#F1EDFF',
    border: 'rgba(139,92,246,0.18)',
    accent: '#8B5CF6',
    accentText: '#FFFFFF',
    text: '#2E2940',
    textMuted: '#746C88',
  },
  rose: {
    bg: '#FFF5F7',
    surface: '#FFFFFF',
    surfaceElevated: '#FFF0F4',
    border: 'rgba(236,72,153,0.16)',
    accent: '#EC4899',
    accentText: '#FFFFFF',
    text: '#3D232E',
    textMuted: '#8A6470',
  },
  cocoa: {
    bg: '#FBF7F2',
    surface: '#FFFFFF',
    surfaceElevated: '#F6EEE6',
    border: 'rgba(192,138,90,0.22)',
    accent: '#C08A5A',
    accentText: '#2A1B12',
    text: '#33261F',
    textMuted: '#7E6A5D',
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
