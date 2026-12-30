// Historical telemetry chart series with real time-window filtering & bucket aggregation.
import { useEffect, useRef, useState } from 'react';
import { limitToLast, onValue, orderByChild, query, ref, remove, startAt } from 'firebase/database';
import { db } from '../services/firebase';
import type { AppToast, HistoricalPoint, HistoryGranularity } from '../types/telemetry';
import { hivePath } from './useLiveTelemetry';

export const RANGE_WINDOW_SEC: Record<HistoryGranularity, number> = {
  seconds: 10 * 60,           // Last 10 min
  minutes: 60 * 60,           // Last 1 hour
  hourly: 24 * 60 * 60,       // Last 24 hours
  daily: 7 * 24 * 60 * 60,    // Last 7 days
  weekly: 30 * 24 * 60 * 60,  // Last 30 days
  monthly: 365 * 24 * 60 * 60, // Last 12 months
  yearly: 5 * 365 * 24 * 60 * 60, // Last 5 years
};

const RANGE_BUCKET_SEC: Record<HistoryGranularity, number> = {
  seconds: 1,
  minutes: 60,
  hourly: 3600,
  daily: 24 * 3600,
  weekly: 7 * 24 * 3600,
  monthly: 30 * 24 * 3600,
  yearly: 365 * 24 * 3600,
};

export const RANGE_BADGE_LABELS: Record<HistoryGranularity, string> = {
  seconds: 'Last 10 Minutes',
  minutes: 'Last 1 Hour',
  hourly: 'Last 24 Hours',
  daily: 'Last 7 Days',
  weekly: 'Last 30 Days',
  monthly: 'Last 12 Months',
  yearly: 'Last 5 Years',
};

function formatPointLabel(epochSec: number, range: HistoryGranularity): string {
  const date = new Date(epochSec * 1000);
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
      return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
    case 'yearly':
      return String(date.getFullYear());
  }
}

interface RawPoint extends HistoricalPoint {
  tsSec: number;
}

function aggregateByRange(raw: RawPoint[], range: HistoryGranularity): HistoricalPoint[] {
  if (raw.length === 0) return [];
  const bucketSec = RANGE_BUCKET_SEC[range];

  if (bucketSec <= 1) {
    return raw.slice(-200).map(({ tsSec: _ts, ...point }) => point);
  }

  const buckets = new Map<number, RawPoint[]>();
  for (const pt of raw) {
    const key = Math.floor(pt.tsSec / bucketSec) * bucketSec;
    const list = buckets.get(key);
    if (list) list.push(pt);
    else buckets.set(key, [pt]);
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a - b)
    .map(([bucketTs, group]) => {
      const avg = (getter: (p: RawPoint) => number) =>
        group.reduce((sum, item) => sum + getter(item), 0) / group.length;
      const last = group[group.length - 1];
      return {
        recordedAt: new Date(bucketTs * 1000).toISOString(),
        label: formatPointLabel(bucketTs, range),
        weightKg: Number(avg((p) => p.weightKg).toFixed(2)),
        temperature: Number(avg((p) => p.temperature).toFixed(2)),
        humidity: Number(avg((p) => p.humidity).toFixed(1)),
        tempTop: Number(avg((p) => p.tempTop).toFixed(2)),
        tempMiddle: Number(avg((p) => p.tempMiddle).toFixed(2)),
        tempBottom: Number(avg((p) => p.tempBottom).toFixed(2)),
        beesIn: Math.round(last.beesIn),
        beesOut: Math.round(last.beesOut),
      };
    });
}

export function useHistoricalData(
  userId: string | null,
  hiveId: string,
  range: HistoryGranularity = 'hourly',
  onNotify?: (type: AppToast['type'], message: string) => void
) {
  const [history, setHistory] = useState<HistoricalPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const notifyRef = useRef(onNotify);
  notifyRef.current = onNotify;

  useEffect(() => {
    if (!userId || !db) {
      setHistory([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const cutoffSec = Math.floor(Date.now() / 1000) - RANGE_WINDOW_SEC[range];
    const historyQuery = query(
      ref(db, hivePath(userId, hiveId, 'telemetry/history')),
      orderByChild('timestamp'),
      startAt(cutoffSec),
      limitToLast(500)
    );

    const unsubscribe = onValue(
      historyQuery,
      (snap) => {
        const rawPoints: RawPoint[] = [];
        snap.forEach((child) => {
          const val = child.val() as Partial<HistoricalPoint> & { timestamp?: number };
          if (!val) return;
          const tsSec =
            typeof val.timestamp === 'number'
              ? val.timestamp
              : val.recordedAt
                ? Math.floor(new Date(val.recordedAt).getTime() / 1000)
                : Math.floor(Date.now() / 1000);
          const recordedAt = val.recordedAt ?? new Date(tsSec * 1000).toISOString();
          rawPoints.push({
            tsSec,
            recordedAt,
            label: val.label ?? formatPointLabel(tsSec, range),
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
        setHistory(aggregateByRange(rawPoints, range));
        setIsLoading(false);
      },
      (err) => {
        console.error('Failed to read telemetry/history from Firebase:', err);
        notifyRef.current?.('error', 'Failed to load historical chart data.');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId, hiveId, range]);

  const clearHistory = async () => {
    if (!userId || !db) return;
    try {
      await remove(ref(db, hivePath(userId, hiveId, 'telemetry/history')));
      notifyRef.current?.('success', 'Chart history cleared.');
    } catch (err) {
      console.error('Failed to clear history in Firebase:', err);
      notifyRef.current?.('error', 'Failed to clear chart history.');
    }
  };

  return { history, isLoading, clearHistory };
}
