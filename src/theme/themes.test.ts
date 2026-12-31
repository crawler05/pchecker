import { DEFAULT_THEME, isThemeId, themes } from './themes';

describe('themes', () => {
  it('defaults to Pink on a fresh install', () => {
    expect(DEFAULT_THEME).toBe('rose');
  });

  it('defines the Lavender, Pink, and Brown palettes', () => {
    expect(themes.lavender).toEqual({
      bg: '#F7F5FF',
      surface: '#FFFFFF',
      surfaceElevated: '#F1EDFF',
      border: 'rgba(139,92,246,0.18)',
      accent: '#8B5CF6',
      accentText: '#FFFFFF',
      text: '#2E2940',
      textMuted: '#746C88',
    });
    expect(themes.rose).toEqual({
      bg: '#FFF5F7',
      surface: '#FFFFFF',
      surfaceElevated: '#FFF0F4',
      border: 'rgba(236,72,153,0.16)',
      accent: '#EC4899',
      accentText: '#FFFFFF',
      text: '#3D232E',
      textMuted: '#8A6470',
    });
    expect(themes.cocoa).toEqual({
      bg: '#FBF7F2',
      surface: '#FFFFFF',
      surfaceElevated: '#F6EEE6',
      border: 'rgba(192,138,90,0.22)',
      accent: '#C08A5A',
      accentText: '#2A1B12',
      text: '#33261F',
      textMuted: '#7E6A5D',
    });
  });

  it('accepts only supported theme identifiers', () => {
    expect(isThemeId('lavender')).toBe(true);
    expect(isThemeId('rose')).toBe(true);
    expect(isThemeId('cocoa')).toBe(true);
    expect(isThemeId('dark')).toBe(false);
    expect(isThemeId(null)).toBe(false);
  });
});
