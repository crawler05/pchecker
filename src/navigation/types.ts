import type { CalendarDate } from '../domain/types';

export type RootStackParamList = {
  Tabs: undefined;
  DailyLog: { date: CalendarDate } | undefined;
};

export type TabParamList = {
  Home: undefined;
  Calendar: undefined;
  Insights: undefined;
  Settings: undefined;
};
