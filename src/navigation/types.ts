import type { CalendarDate } from '../domain/types';

export type PrimaryRoute = 'Home' | 'Calendar' | 'Insights' | 'Settings' | 'About';

export type RootStackParamList = {
  Primary: undefined;
  DailyLog: { date: CalendarDate } | undefined;
};
