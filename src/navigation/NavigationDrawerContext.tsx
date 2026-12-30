import { createContext, useContext } from 'react';
import type { PropsWithChildren } from 'react';

interface NavigationDrawerContextValue {
  openDrawer: () => void;
}

const NavigationDrawerContext = createContext<NavigationDrawerContextValue | null>(
  null,
);

export function NavigationDrawerProvider({
  openDrawer,
  children,
}: PropsWithChildren<{ openDrawer: () => void }>) {
  return (
    <NavigationDrawerContext.Provider value={{ openDrawer }}>
      {children}
    </NavigationDrawerContext.Provider>
  );
}

export function useNavigationDrawer(): NavigationDrawerContextValue {
  const context = useContext(NavigationDrawerContext);
  if (!context) {
    throw new Error(
      'useNavigationDrawer must be used within NavigationDrawerProvider.',
    );
  }
  return context;
}
