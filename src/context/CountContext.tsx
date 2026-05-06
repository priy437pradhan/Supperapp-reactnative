import React, { createContext, useCallback, useContext, useState } from 'react';
import { fetchCounts } from '@/services/countService';

interface Counts {
  draft: number;
  waitList: number;
  waitingInOutput: number;
  inputToStringer: number;
  outputToStringer: number;
  rejected: number;
  published: number;
}

interface CountContextValue {
  counts: Counts;
  refreshCounts: () => Promise<void>;
}

const defaultCounts: Counts = {
  draft: 0,
  waitList: 0,
  waitingInOutput: 0,
  inputToStringer: 0,
  outputToStringer: 0,
  rejected: 0,
  published: 0,
};

export const CountContext = createContext<CountContextValue>({
  counts: defaultCounts,
  refreshCounts: async () => {},
});

export const CountProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [counts, setCounts] = useState<Counts>(defaultCounts);

  const refreshCounts = useCallback(async () => {
    try {
      const fresh = await fetchCounts();
      setCounts(fresh);
    } catch (e) {
      console.error('Failed to refresh counts', e);
    }
  }, []);

  return (
    <CountContext.Provider value={{ counts, refreshCounts }}>
      {children}
    </CountContext.Provider>
  );
};

export const useCount = () => useContext(CountContext);
export default CountProvider;