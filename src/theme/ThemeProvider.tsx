import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';
import {
  getSettingsValue,
  setSettingsValue,
} from '../storage/sqliteSettings';
import { lightTokens } from './tokens';
import type { ThemeTokens } from './tokens';
import { DEFAULT_THEME, isThemeId, themes } from './themes';
import type { ThemeDefinition, ThemeId } from './themes';

export interface ThemeContextValue {
  tokens: ThemeTokens;
  mode: 'light' | 'dark';
  theme: ThemeId;
  setTheme(theme: ThemeId): Promise<void>;
}

interface ThemeProviderProps {
  theme?: ThemeId;
  onThemeChange?(theme: ThemeId): Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function accentVariant(accent: string, alpha: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(accent) ? `${accent}${alpha}` : accent;
}

function createThemeTokens(definition: ThemeDefinition): ThemeTokens {
  return {
    ...lightTokens,
    colors: {
      ...lightTokens.colors,
      background: definition.bg,
      surface: definition.surface,
      surfaceMuted: definition.surfaceElevated,
      text: definition.text,
      textMuted: definition.textMuted,
      primary: definition.accent,
      primaryText: definition.accentText,
      border: definition.border,
      predicted: definition.accent,
      fertile: accentVariant(definition.accent, '80'),
      ovulation: accentVariant(definition.accent, 'CC'),
    },
  };
}

export function ThemeProvider({
  theme,
  onThemeChange,
  children,
}: PropsWithChildren<ThemeProviderProps>) {
  const [activeTheme, setActiveTheme] = useState<ThemeId>(
    theme ?? DEFAULT_THEME,
  );
  const selectionRef = useRef(false);

  useEffect(() => {
    if (theme) {
      setActiveTheme(theme);
    }
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    if (theme === undefined) {
      void getSettingsValue('theme')
        .then((savedTheme) => {
          if (
            !cancelled &&
            !selectionRef.current &&
            isThemeId(savedTheme)
          ) {
            setActiveTheme(savedTheme);
          }
        })
        .catch(() => undefined);
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const setTheme = useCallback(
    async (nextTheme: ThemeId) => {
      if (!isThemeId(nextTheme)) {
        throw new Error('Unsupported theme.');
      }
      const previousTheme = activeTheme;
      selectionRef.current = true;
      setActiveTheme(nextTheme);
      try {
        if (onThemeChange) {
          await onThemeChange(nextTheme);
        } else {
          await setSettingsValue('theme', nextTheme);
        }
        setActiveTheme(nextTheme);
      } catch (error) {
        selectionRef.current = false;
        setActiveTheme(previousTheme);
        throw error;
      }
    },
    [activeTheme, onThemeChange],
  );

  const tokens = useMemo(
    () => createThemeTokens(themes[activeTheme]),
    [activeTheme],
  );
  const value = useMemo<ThemeContextValue>(
    () => ({ tokens, mode: 'light', theme: activeTheme, setTheme }),
    [tokens, activeTheme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider.');
  }
  return context;
}
