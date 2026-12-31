import { PRIMARY_ROUTES } from './routes';

describe('primary navigation routes', () => {
  it('lists primary pages in the required order', () => {
    expect(PRIMARY_ROUTES.map((route) => route.key)).toEqual([
      'Home',
      'Calendar',
      'Insights',
      'Settings',
      'About',
    ]);
    expect(PRIMARY_ROUTES.map((route) => route.label)).toEqual([
      'Today',
      'Calendar',
      'Insights',
      'Settings',
      'About',
    ]);
  });
});
