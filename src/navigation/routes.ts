import type { PrimaryRoute } from './types';

export const PRIMARY_ROUTES: ReadonlyArray<{
  key: PrimaryRoute;
  label: string;
}> = [
  { key: 'Home', label: 'Today' },
  { key: 'Calendar', label: 'Calendar' },
  { key: 'Insights', label: 'Insights' },
  { key: 'Settings', label: 'Settings' },
  { key: 'About', label: 'About' },
];
