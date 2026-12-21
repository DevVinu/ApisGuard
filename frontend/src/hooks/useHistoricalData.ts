// UI-only chart history generator per granularity (seconds..yearly) with local Clear Data support.
import { useEffect, useState } from 'react';
import { buildMockHistory } from '../data/hiveDefaults';
import type { HistoricalPoint, HistoryGranularity } from '../types/telemetry';

export function useHistoricalData(range: HistoryGranularity = 'seconds') {
  const [history, setHistory] = useState<HistoricalPoint[]>(() => buildMockHistory(range));
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(false);
    setHistory(buildMockHistory(range));
  }, [range]);

  const clearHistory = () => {
    setHistory([]);
  };

  return { history, isLoading, clearHistory };
}
