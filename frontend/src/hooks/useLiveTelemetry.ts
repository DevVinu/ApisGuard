// Live telemetry, connection status, GPS trail, and active alerts synced from Firebase RTDB.
import { useEffect, useRef, useState } from 'react';
import { onValue, ref, update } from 'firebase/database';
import { db } from '../services/firebase';
import type { AppToast, HiveAlert, LatLngPoint, LiveTelemetry } from '../types/telemetry';
import { sendCriticalAlertNotification } from '../utils/notifications';

const MAX_TRAIL_POINTS = 50;

export function hivePath(userId: string, hiveId: string, subPath: string): string {
  return `users/${userId}/hives/${hiveId}/${subPath}`;
}

export function useLiveTelemetry(
  userId: string | null,
  hiveId: string,
  hiveName: string,
  onNotify?: (type: AppToast['type'], message: string) => void
) {
  const [telemetry, setTelemetry] = useState<LiveTelemetry | null>(null);
  const [alerts, setAlerts] = useState<HiveAlert[]>([]);
  const [gpsTrail, setGpsTrail] = useState<LatLngPoint[]>([]);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  const seenAlertIdsRef = useRef<Set<string>>(new Set());
  const isFirstAlertLoadRef = useRef(true);
  const notifyRef = useRef(onNotify);
  notifyRef.current = onNotify;

  useEffect(() => {
    setGpsTrail([]);
    seenAlertIdsRef.current = new Set();
    isFirstAlertLoadRef.current = true;

    if (!userId || !db) {
      setTelemetry(null);
      setAlerts([]);
      setIsBackendConnected(false);
      return;
    }

    const connectedRef = ref(db, '.info/connected');
    const unsubConnected = onValue(connectedRef, (snap) => {
      setIsBackendConnected(Boolean(snap.val()));
    });

    const latestRef = ref(db, hivePath(userId, hiveId, 'telemetry/latest'));
    const unsubTelemetry = onValue(
      latestRef,
      (snap) => {
        const data = snap.val() as LiveTelemetry | null;
        setTelemetry(data ?? null);
        if (data?.location && Number.isFinite(data.location.latitude) && Number.isFinite(data.location.longitude)) {
          const nextPt = { lat: data.location.latitude, lng: data.location.longitude };
          setGpsTrail((prev) => {
            const last = prev[prev.length - 1];
            if (
              last &&
              Math.abs(last.lat - nextPt.lat) < 1e-6 &&
              Math.abs(last.lng - nextPt.lng) < 1e-6
            ) {
              return prev;
            }
            return [...prev.slice(-(MAX_TRAIL_POINTS - 1)), nextPt];
          });
        }
      },
      (err) => {
        console.error('Failed to read telemetry/latest from Firebase:', err);
        notifyRef.current?.('error', 'Failed to sync live telemetry from Firebase.');
      }
    );

    const alertsRef = ref(db, hivePath(userId, hiveId, 'alerts'));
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

        if (!isFirstAlertLoadRef.current) {
          for (const alert of items) {
            if (!seenAlertIdsRef.current.has(alert.id)) {
              sendCriticalAlertNotification(alert, hiveName);
            }
          }
        }
        seenAlertIdsRef.current = new Set(items.map((a) => a.id));
        isFirstAlertLoadRef.current = false;

        setAlerts(items);
      },
      (err) => {
        console.error('Failed to read alerts from Firebase:', err);
        notifyRef.current?.('error', 'Failed to sync alerts from Firebase.');
      }
    );

    return () => {
      unsubConnected();
      unsubTelemetry();
      unsubAlerts();
    };
  }, [userId, hiveId, hiveName]);

  const dismissAlert = async (alertId: string) => {
    if (!userId || !db) return;
    try {
      await update(ref(db, hivePath(userId, hiveId, `alerts/${alertId}`)), { isResolved: true });
    } catch (err) {
      console.error('Failed to dismiss alert in Firebase:', err);
      notifyRef.current?.('error', 'Could not dismiss alert. Check your connection.');
    }
  };

  return {
    telemetry,
    alerts,
    gpsTrail,
    isBackendConnected,
    dismissAlert,
  };
}
