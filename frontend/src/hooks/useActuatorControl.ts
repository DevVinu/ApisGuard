// UI-only actuator state and local activity log simulation for Entrance Gate & Sugar Syrup Pump.
import { useState } from 'react';
import { INITIAL_ACTUATORS, MOCK_LOGS } from '../data/hiveDefaults';
import type { ActuatorState, ControlMode, GatePosition } from '../types/actuator';
import type { ActivityLogEntry } from '../types/telemetry';

const GATE_ANGLES: Record<GatePosition, number> = {
  OPEN: 0,
  GUARD_MODE: 70,
  CLOSED: 90,
};

export function useActuatorControl() {
  const [actuators, setActuators] = useState<ActuatorState>(INITIAL_ACTUATORS);
  const [logs, setLogs] = useState<ActivityLogEntry[]>(MOCK_LOGS);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const appendLog = (message: string, status: ActivityLogEntry['status'] = 'acknowledged') => {
    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        category: 'actuator',
        message,
        status,
      },
      ...prev,
    ]);
  };

  const simulateSync = (label: string, logMessage: string) => {
    setPendingAction(label);
    appendLog(`${logMessage} (UI preview)`, 'acknowledged');
    window.setTimeout(() => {
      setPendingAction((current) => (current === label ? null : current));
    }, 350);
  };

  const updateGate = (position: GatePosition) => {
    const angle = GATE_ANGLES[position];
    setActuators((prev) => ({
      ...prev,
      entranceGate: { position, angle },
    }));
    simulateSync('gate', `Entrance gate moved to ${position} (${angle}°)`);
  };

  const toggleSyrupAutoMode = (mode: ControlMode) => {
    setActuators((prev) => ({
      ...prev,
      syrupDispenser: { ...prev.syrupDispenser, mode },
    }));
    simulateSync('syrup-mode', `Sugar syrup auto-feed set to ${mode}`);
  };

  const dispenseSyrup = () => {
    const durationSec = actuators.syrupDispenser.durationSec;
    const nowIso = new Date().toISOString();
    setActuators((prev) => ({
      ...prev,
      syrupDispenser: {
        ...prev.syrupDispenser,
        isDispensing: true,
        lastDispensedAt: nowIso,
      },
    }));

    simulateSync('syrup-dispense', `Sugar syrup dispensed for ${durationSec}s`);

    window.setTimeout(() => {
      setActuators((prev) => ({
        ...prev,
        syrupDispenser: { ...prev.syrupDispenser, isDispensing: false },
      }));
    }, durationSec * 1000);
  };

  const clearLogs = () => {
    setLogs([]);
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
