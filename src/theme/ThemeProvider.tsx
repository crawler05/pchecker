import { createContext, useContext, useMemo } from 'react';
import type { PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import type { ThemeMode } from '../domain/types';
import { darkTokens, lightTokens } from './tokens';
import type { ThemeTokens } from './tokens';

interface ThemeContextValue {
  tokens: ThemeTokens;
  mode: 'light' | 'dark';
  preference: ThemeMode;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  mode,
  children,
}: PropsWithChildren<{ mode: ThemeMode }>) {
  const systemScheme = useColorScheme();
  const resolvedMode =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;
  const tokens = resolvedMode === 'dark' ? darkTokens : lightTokens;
  const value = useMemo(
    () => ({ tokens, mode: resolvedMode, preference: mode }),
    [mode, resolvedMode, tokens],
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
