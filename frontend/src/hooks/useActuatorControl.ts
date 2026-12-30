// Actuator state (Gate, Syrup Pump, Mist Sprayer), command acknowledgments, timeouts, and activity log.
import { useEffect, useRef, useState } from 'react';
import { limitToLast, onValue, orderByChild, push, query, ref, remove, update } from 'firebase/database';
import { INITIAL_ACTUATORS } from '../data/hiveDefaults';
import { db } from '../services/firebase';
import type { ActuatorState, ControlMode, GatePosition } from '../types/actuator';
import type { ActivityLogEntry, AppToast } from '../types/telemetry';
import { hivePath } from './useLiveTelemetry';

const GATE_ANGLES: Record<GatePosition, number> = {
  OPEN: 0,
  GUARD_MODE: 70,
  CLOSED: 90,
};

function makeCommandId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function useActuatorControl(
  userId: string | null,
  hiveId: string,
  onNotify?: (type: AppToast['type'], message: string) => void
) {
  const [actuators, setActuators] = useState<ActuatorState>(INITIAL_ACTUATORS);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const notifyRef = useRef(onNotify);
  notifyRef.current = onNotify;

  useEffect(() => {
    if (!userId || !db) {
      setActuators(INITIAL_ACTUATORS);
      setLogs([]);
      return;
    }

    const actuatorsRef = ref(db, hivePath(userId, hiveId, 'actuators'));
    const unsubActuators = onValue(
      actuatorsRef,
      (snap) => {
        const val = snap.val() as Partial<ActuatorState> | null;
        if (!val) {
          setActuators(INITIAL_ACTUATORS);
          return;
        }
        setActuators((prev) => ({
          entranceGate: { ...prev.entranceGate, ...(val.entranceGate ?? {}) },
          syrupDispenser: { ...prev.syrupDispenser, ...(val.syrupDispenser ?? {}) },
          mistSprayer: { ...prev.mistSprayer, ...(val.mistSprayer ?? {}) },
        }));
      },
      (err) => {
        console.error('Failed to read actuators from Firebase:', err);
        notifyRef.current?.('error', 'Failed to read actuator states from Firebase.');
      }
    );

    const logsQuery = query(
      ref(db, hivePath(userId, hiveId, 'logs')),
      orderByChild('timestamp'),
      limitToLast(100)
    );
    const unsubLogs = onValue(
      logsQuery,
      (snap) => {
        const items: ActivityLogEntry[] = [];
        snap.forEach((child) => {
          const val = child.val() as Omit<ActivityLogEntry, 'id'> | null;
          if (val && child.key) {
            items.push({ ...val, id: child.key });
          }
        });
        items.reverse();
        setLogs(items);
      },
      (err) => {
        console.error('Failed to read logs from Firebase:', err);
        notifyRef.current?.('error', 'Failed to load activity logs from Firebase.');
      }
    );

    return () => {
      unsubActuators();
      unsubLogs();
    };
  }, [userId, hiveId]);

  // Recover from stuck isDispensing / isSpraying flags if ESP32 goes offline mid-cycle
  useEffect(() => {
    if (!userId || !db) return;

    const timer = window.setInterval(() => {
      const now = Date.now();
      const syrupUntil = actuators.syrupDispenser.dispenseUntil ?? 0;
      if (actuators.syrupDispenser.isDispensing && syrupUntil > 0 && now > syrupUntil + 5000) {
        update(ref(db, hivePath(userId, hiveId, 'actuators/syrupDispenser')), {
          isDispensing: false,
          ackStatus: 'failed',
        }).catch(() => undefined);
        notifyRef.current?.('warning', 'Syrup dispense timed out — check if hive is online.');
      }

      const sprayUntil = actuators.mistSprayer.sprayUntil ?? 0;
      if (actuators.mistSprayer.isSpraying && sprayUntil > 0 && now > sprayUntil + 5000) {
        update(ref(db, hivePath(userId, hiveId, 'actuators/mistSprayer')), {
          isSpraying: false,
          ackStatus: 'failed',
        }).catch(() => undefined);
        notifyRef.current?.('warning', 'Mist spray timed out — check if hive is online.');
      }
    }, 2000);

    return () => window.clearInterval(timer);
  }, [userId, hiveId, actuators.syrupDispenser, actuators.mistSprayer]);

  const appendLog = async (
    message: string,
    status: ActivityLogEntry['status'] = 'pending',
    category: ActivityLogEntry['category'] = 'actuator'
  ) => {
    if (!userId || !db) return;
    await push(ref(db, hivePath(userId, hiveId, 'logs')), {
      timestamp: new Date().toISOString(),
      category,
      message,
      status,
    });
  };

  const updateGate = async (position: GatePosition) => {
    if (!userId || !db) return;
    const angle = GATE_ANGLES[position];
    const commandId = makeCommandId();
    setPendingAction('gate');
    try {
      await update(ref(db, hivePath(userId, hiveId, 'actuators/entranceGate')), {
        position,
        angle,
        updatedAt: Math.floor(Date.now() / 1000),
        ackStatus: 'pending',
        commandId,
      });
      await appendLog(`Entrance gate command: ${position} (${angle}°)`, 'pending');
      notifyRef.current?.('info', `Gate command sent: ${position.replace('_', ' ')} (${angle}°)`);
    } catch (err) {
      console.error('Failed to update entrance gate in Firebase:', err);
      await appendLog(`Entrance gate command FAILED: ${position}`, 'failed').catch(() => undefined);
      notifyRef.current?.('error', 'Failed to send entrance gate command.');
    } finally {
      setPendingAction((current) => (current === 'gate' ? null : current));
    }
  };

  const toggleSyrupAutoMode = async (mode: ControlMode) => {
    if (!userId || !db) return;
    setPendingAction('syrup-mode');
    try {
      await update(ref(db, hivePath(userId, hiveId, 'actuators/syrupDispenser')), { mode });
      await appendLog(`Sugar syrup auto-feed set to ${mode}`, 'sent');
      notifyRef.current?.('success', `Syrup auto-feed set to ${mode}.`);
    } catch (err) {
      console.error('Failed to update syrup mode in Firebase:', err);
      notifyRef.current?.('error', 'Failed to update syrup auto-feed mode.');
    } finally {
      setPendingAction((current) => (current === 'syrup-mode' ? null : current));
    }
  };

  const dispenseSyrup = async () => {
    if (!userId || !db) return;
    const durationSec = actuators.syrupDispenser.durationSec || 5;
    const nowIso = new Date().toISOString();
    const dispenseUntil = Date.now() + durationSec * 1000;
    const commandId = makeCommandId();
    setPendingAction('syrup-dispense');
    try {
      await update(ref(db, hivePath(userId, hiveId, 'actuators/syrupDispenser')), {
        isDispensing: true,
        durationSec,
        dispenseUntil,
        lastDispensedAt: nowIso,
        ackStatus: 'pending',
        commandId,
      });
      await appendLog(`Sugar syrup dispense requested for ${durationSec}s`, 'pending');
      notifyRef.current?.('info', `Dispensing syrup for ${durationSec}s...`);
    } catch (err) {
      console.error('Failed to trigger syrup dispense in Firebase:', err);
      notifyRef.current?.('error', 'Failed to trigger sugar syrup dispenser.');
    } finally {
      setPendingAction((current) => (current === 'syrup-dispense' ? null : current));
    }
  };

  const toggleMistMode = async (mode: ControlMode) => {
    if (!userId || !db) return;
    setPendingAction('mist-mode');
    try {
      await update(ref(db, hivePath(userId, hiveId, 'actuators/mistSprayer')), { mode });
      await appendLog(`Mist sprayer auto-deterrent set to ${mode}`, 'sent');
      notifyRef.current?.('success', `Mist sprayer mode set to ${mode}.`);
    } catch (err) {
      console.error('Failed to update mist mode in Firebase:', err);
      notifyRef.current?.('error', 'Failed to update mist sprayer mode.');
    } finally {
      setPendingAction((current) => (current === 'mist-mode' ? null : current));
    }
  };

  const triggerMistSpray = async () => {
    if (!userId || !db) return;
    const durationSec = Math.min(actuators.mistSprayer.durationSec || 3, 5);
    const nowIso = new Date().toISOString();
    const sprayUntil = Date.now() + durationSec * 1000;
    const commandId = makeCommandId();
    setPendingAction('mist-spray');
    try {
      await update(ref(db, hivePath(userId, hiveId, 'actuators/mistSprayer')), {
        isSpraying: true,
        durationSec,
        sprayUntil,
        lastSprayedAt: nowIso,
        ackStatus: 'pending',
        commandId,
      });
      await appendLog(`Mist sprayer deterrent triggered for ${durationSec}s`, 'pending');
      notifyRef.current?.('info', `Mist sprayer triggered for ${durationSec}s...`);
    } catch (err) {
      console.error('Failed to trigger mist sprayer in Firebase:', err);
      notifyRef.current?.('error', 'Failed to trigger mist sprayer.');
    } finally {
      setPendingAction((current) => (current === 'mist-spray' ? null : current));
    }
  };

  const clearLogs = async () => {
    if (!userId || !db) return;
    try {
      await remove(ref(db, hivePath(userId, hiveId, 'logs')));
      notifyRef.current?.('success', 'Activity logs cleared.');
    } catch (err) {
      console.error('Failed to clear logs in Firebase:', err);
      notifyRef.current?.('error', 'Failed to clear logs in Firebase.');
    }
  };

  return {
    actuators,
    logs,
    pendingAction,
    updateGate,
    toggleSyrupAutoMode,
    dispenseSyrup,
    toggleMistMode,
    triggerMistSpray,
    clearLogs,
  };
}
