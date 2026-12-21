// UI-only telemetry & alert state powered by local preview data (no backend required).
import { useState } from 'react';
import { MOCK_ALERTS, MOCK_TELEMETRY } from '../data/hiveDefaults';
import type { HiveAlert, LiveTelemetry } from '../types/telemetry';

export function useLiveTelemetry(enabled = true) {
  const [telemetry] = useState<LiveTelemetry>(MOCK_TELEMETRY);
  const [alerts, setAlerts] = useState<HiveAlert[]>(MOCK_ALERTS);

  const dismissAlert = (alertId: number) => {
    setAlerts((prev) => prev.filter((item) => item.id !== alertId));
  };

  return {
    telemetry: enabled ? telemetry : null,
    alerts: enabled ? alerts : [],
    isBackendConnected: enabled,
    dismissAlert,
  };
}
