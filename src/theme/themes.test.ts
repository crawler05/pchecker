import { DEFAULT_THEME, isThemeId, themes } from './themes';

describe('themes', () => {
  it('defaults to Pink on a fresh install', () => {
    expect(DEFAULT_THEME).toBe('rose');
  });

  it('defines the Lavender, Pink, and Brown palettes', () => {
    expect(themes.lavender).toEqual({
      bg: '#101014',
      surface: '#181820',
      surfaceElevated: '#1C1C24',
      border: 'rgba(255,255,255,0.06)',
      accent: '#C4B5FD',
      accentText: '#121218',
      text: '#FFFFFF',
      textMuted: '#9CA3AF',
    });
    expect(themes.rose).toEqual({
      bg: '#141012',
      surface: '#20181C',
      surfaceElevated: '#281E24',
      border: 'rgba(244,167,185,0.12)',
      accent: '#F4A7B9',
      accentText: '#1A1014',
      text: '#FDF2F5',
      textMuted: '#BFA5AD',
    });
    expect(themes.cocoa).toEqual({
      bg: '#14110F',
      surface: '#201B18',
      surfaceElevated: '#2A221E',
      border: 'rgba(212,163,115,0.12)',
      accent: '#D4A373',
      accentText: '#1A130E',
      text: '#F8F2EC',
      textMuted: '#B5A498',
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
