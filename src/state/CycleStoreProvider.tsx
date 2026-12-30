import { createContext, useContext } from 'react';
import type { PropsWithChildren } from 'react';
import { useCycleStore } from './useCycleStore';
import type { UseCycleStoreOptions, UseCycleStoreResult } from './useCycleStore';

const CycleStoreContext = createContext<UseCycleStoreResult | null>(null);

export function CycleStoreProvider({
  children,
  options,
}: PropsWithChildren<{ options?: UseCycleStoreOptions }>) {
  const store = useCycleStore(options);
  return (
    <CycleStoreContext.Provider value={store}>
      {children}
    </CycleStoreContext.Provider>
  );
}

export function useCycleStoreContext(): UseCycleStoreResult {
  const context = useContext(CycleStoreContext);
  if (!context) {
    throw new Error('useCycleStoreContext must be used within CycleStoreProvider.');
  }
  return context;
}
