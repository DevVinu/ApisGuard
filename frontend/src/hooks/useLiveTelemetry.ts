// Live telemetry, connection status, and active alerts synced from Firebase Realtime Database.
import { useEffect, useState } from 'react';
import { onValue, ref, update } from 'firebase/database';
import { db } from '../services/firebase';
import type { HiveAlert, LiveTelemetry } from '../types/telemetry';

export function useLiveTelemetry(enabled = true) {
  const [telemetry, setTelemetry] = useState<LiveTelemetry | null>(null);
  const [alerts, setAlerts] = useState<HiveAlert[]>([]);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setTelemetry(null);
      setAlerts([]);
      setIsBackendConnected(false);
      return;
    }

    const connectedRef = ref(db, '.info/connected');
    const unsubConnected = onValue(connectedRef, (snap) => {
      setIsBackendConnected(Boolean(snap.val()));
    });

    const latestRef = ref(db, 'telemetry/latest');
    const unsubTelemetry = onValue(
      latestRef,
      (snap) => {
        const data = snap.val() as LiveTelemetry | null;
        setTelemetry(data ?? null);
      },
      (err) => {
        console.error('Failed to read telemetry/latest from Firebase:', err);
      }
    );

    const alertsRef = ref(db, 'alerts');
    const unsubAlerts = onValue(
      alertsRef,
      (snap) => {
        const items: HiveAlert[] = [];
        snap.forEach((child) => {
          const val = child.val() as Omit<HiveAlert, 'id'> | null;
          if (val && !val.isResolved && child.key) {
            items.push({ ...val, id: child.key });
          }
        });
        items.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
        setAlerts(items);
      },
      (err) => {
        console.error('Failed to read alerts from Firebase:', err);
      }
    );

    return () => {
      unsubConnected();
      unsubTelemetry();
      unsubAlerts();
    };
  }, [enabled]);

  const dismissAlert = async (alertId: string) => {
    try {
      await update(ref(db, `alerts/${alertId}`), { isResolved: true });
    } catch (err) {
      console.error('Failed to dismiss alert in Firebase:', err);
    }
  };

  return {
    telemetry,
    alerts,
    isBackendConnected,
    dismissAlert,
  };
}
