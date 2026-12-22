// Actuator state and activity log synced with Firebase Realtime Database.
import { useEffect, useState } from 'react';
import { limitToLast, onValue, orderByChild, push, query, ref, remove, update } from 'firebase/database';
import { INITIAL_ACTUATORS } from '../data/hiveDefaults';
import { db } from '../services/firebase';
import type { ActuatorState, ControlMode, GatePosition } from '../types/actuator';
import type { ActivityLogEntry } from '../types/telemetry';

const GATE_ANGLES: Record<GatePosition, number> = {
  OPEN: 0,
  GUARD_MODE: 70,
  CLOSED: 90,
};

export function useActuatorControl(enabled = true) {
  const [actuators, setActuators] = useState<ActuatorState>(INITIAL_ACTUATORS);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setActuators(INITIAL_ACTUATORS);
      setLogs([]);
      return;
    }

    const actuatorsRef = ref(db, 'actuators');
    const unsubActuators = onValue(
      actuatorsRef,
      (snap) => {
        const val = snap.val() as Partial<ActuatorState> | null;
        if (!val) return;
        setActuators((prev) => ({
          entranceGate: val.entranceGate ?? prev.entranceGate,
          syrupDispenser: val.syrupDispenser ?? prev.syrupDispenser,
        }));
      },
      (err) => {
        console.error('Failed to read actuators from Firebase:', err);
      }
    );

    const logsQuery = query(ref(db, 'logs'), orderByChild('timestamp'), limitToLast(100));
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
      }
    );

    return () => {
      unsubActuators();
      unsubLogs();
    };
  }, [enabled]);

  const appendLog = async (message: string, status: ActivityLogEntry['status'] = 'sent') => {
    await push(ref(db, 'logs'), {
      timestamp: new Date().toISOString(),
      category: 'actuator',
      message,
      status,
    });
  };

  const updateGate = async (position: GatePosition) => {
    const angle = GATE_ANGLES[position];
    setPendingAction('gate');
    try {
      await update(ref(db, 'actuators/entranceGate'), {
        position,
        angle,
        updatedAt: Math.floor(Date.now() / 1000),
      });
      await appendLog(`Entrance gate moved to ${position} (${angle}°)`, 'sent');
    } catch (err) {
      console.error('Failed to update entrance gate in Firebase:', err);
    } finally {
      setPendingAction((current) => (current === 'gate' ? null : current));
    }
  };

  const toggleSyrupAutoMode = async (mode: ControlMode) => {
    setPendingAction('syrup-mode');
    try {
      await update(ref(db, 'actuators/syrupDispenser'), { mode });
      await appendLog(`Sugar syrup auto-feed set to ${mode}`, 'sent');
    } catch (err) {
      console.error('Failed to update syrup mode in Firebase:', err);
    } finally {
      setPendingAction((current) => (current === 'syrup-mode' ? null : current));
    }
  };

  const dispenseSyrup = async () => {
    const durationSec = actuators.syrupDispenser.durationSec || 5;
    const nowIso = new Date().toISOString();
    const dispenseUntil = Date.now() + durationSec * 1000;
    setPendingAction('syrup-dispense');
    try {
      await update(ref(db, 'actuators/syrupDispenser'), {
        isDispensing: true,
        durationSec,
        dispenseUntil,
        lastDispensedAt: nowIso,
      });
      await appendLog(`Sugar syrup dispense requested for ${durationSec}s`, 'sent');
    } catch (err) {
      console.error('Failed to trigger syrup dispense in Firebase:', err);
    } finally {
      setPendingAction((current) => (current === 'syrup-dispense' ? null : current));
    }
  };

  const clearLogs = async () => {
    try {
      await remove(ref(db, 'logs'));
    } catch (err) {
      console.error('Failed to clear logs in Firebase:', err);
    }
  };

  return {
    actuators,
    logs,
    pendingAction,
    updateGate,
    toggleSyrupAutoMode,
    dispenseSyrup,
    clearLogs,
  };
}
