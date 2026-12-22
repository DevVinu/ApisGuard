// Historical telemetry chart series synced from Firebase Realtime Database.
import { useEffect, useState } from 'react';
import { limitToLast, onValue, orderByChild, query, ref, remove } from 'firebase/database';
import { db } from '../services/firebase';
import type { HistoricalPoint, HistoryGranularity } from '../types/telemetry';

function formatPointLabel(isoOrEpoch: string | number, range: HistoryGranularity): string {
  const date = typeof isoOrEpoch === 'number' ? new Date(isoOrEpoch * 1000) : new Date(isoOrEpoch);
  if (Number.isNaN(date.getTime())) return '';

  switch (range) {
    case 'seconds':
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    case 'minutes':
    case 'hourly':
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    case 'daily':
    case 'weekly':
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    case 'monthly':
    case 'yearly':
      return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
  }
}

export function useHistoricalData(range: HistoryGranularity = 'seconds', enabled = true) {
  const [history, setHistory] = useState<HistoricalPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setHistory([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const historyQuery = query(
      ref(db, 'telemetry/history'),
      orderByChild('timestamp'),
      limitToLast(200)
    );

    const unsubscribe = onValue(
      historyQuery,
      (snap) => {
        const points: HistoricalPoint[] = [];
        snap.forEach((child) => {
          const val = child.val() as Partial<HistoricalPoint> & { timestamp?: number };
          if (!val) return;
          const recordedAt =
            val.recordedAt ??
            (val.timestamp ? new Date(val.timestamp * 1000).toISOString() : new Date().toISOString());
          points.push({
            recordedAt,
            label: val.label ?? formatPointLabel(recordedAt, range),
            weightKg: Number(val.weightKg ?? 0),
            temperature: Number(val.temperature ?? 0),
            humidity: Number(val.humidity ?? 0),
            tempTop: Number(val.tempTop ?? val.temperature ?? 0),
            tempMiddle: Number(val.tempMiddle ?? val.temperature ?? 0),
            tempBottom: Number(val.tempBottom ?? val.temperature ?? 0),
            beesIn: Number(val.beesIn ?? 0),
            beesOut: Number(val.beesOut ?? 0),
          });
        });
        setHistory(points);
        setIsLoading(false);
      },
      (err) => {
        console.error('Failed to read telemetry/history from Firebase:', err);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [range, enabled]);

  const clearHistory = async () => {
    try {
      await remove(ref(db, 'telemetry/history'));
    } catch (err) {
      console.error('Failed to clear history in Firebase:', err);
    }
  };

  return { history, isLoading, clearHistory };
}
