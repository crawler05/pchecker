import type { FlowIntensity } from '../domain/types';

export interface ThemeTokens {
  colors: {
    background: string;
    surface: string;
    surfaceMuted: string;
    text: string;
    textMuted: string;
    primary: string;
    primaryText: string;
    border: string;
    danger: string;
    warning: string;
    success: string;
    predicted: string;
    fertile: string;
    ovulation: string;
    overlay: string;
    flow: Record<FlowIntensity, string>;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  radii: {
    sm: number;
    md: number;
    lg: number;
    pill: number;
  };
  typography: {
    display: number;
    title: number;
    headline: number;
    body: number;
    caption: number;
  };
}

const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

const radii = {
  sm: 6,
  md: 10,
  lg: 18,
  pill: 999,
};

const typography = {
  display: 30,
  title: 24,
  headline: 20,
  body: 16,
  caption: 13,
};

export const lightTokens: ThemeTokens = {
  colors: {
    background: '#F7F5F2',
    surface: '#FFFFFF',
    surfaceMuted: '#EEEAF2',
    text: '#20242B',
    textMuted: '#525B68',
    primary: '#6754A3',
    primaryText: '#FFFFFF',
    border: '#D8D2DF',
    danger: '#A61B1B',
    warning: '#7A4B00',
    success: '#216E45',
    predicted: '#7A5AF8',
    fertile: '#9A6700',
    ovulation: '#B54708',
    overlay: 'rgba(32, 36, 43, 0.45)',
    flow: {
      none: 'transparent',
      spotting: '#C9A7EB',
      light: '#A8C7FA',
      medium: '#7FA6E8',
      heavy: '#4F73B9',
      very_heavy: '#2F4F8F',
    },
  },
  spacing,
  radii,
  typography,
};

export const darkTokens: ThemeTokens = {
  colors: {
    background: '#101014',
    surface: '#181820',
    surfaceMuted: '#1C1C24',
    text: '#E8E8F0',
    textMuted: '#A7A7B3',
    primary: '#C4B5FD',
    primaryText: '#121218',
    border: 'rgba(255,255,255,0.06)',
    danger: '#FF9B92',
    warning: '#FFD08A',
    success: '#8BD8AE',
    predicted: '#C4B5FD',
    fertile: '#FFD08A',
    ovulation: '#FFB86B',
    overlay: 'rgba(0, 0, 0, 0.65)',
    flow: {
      none: 'transparent',
      spotting: '#D8B4FE',
      light: '#BFDBFE',
      medium: '#93C5FD',
      heavy: '#60A5FA',
      very_heavy: '#3B82F6',
    },
  },
  spacing,
  radii,
  typography,
};
