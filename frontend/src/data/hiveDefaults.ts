import type { ActuatorState } from '../types/actuator';
import type {
  ActivityLogEntry,
  AuthUser,
  HistoricalPoint,
  HistoryGranularity,
  HiveAlert,
  HiveSettings,
  HiveSummary,
  LiveTelemetry,
} from '../types/telemetry';

export const DEFAULT_HIVE_ID = 'hive-01';
export const DEFAULT_HIVES: HiveSummary[] = [{ id: DEFAULT_HIVE_ID, name: 'Hive 01' }];
export const STALE_TELEMETRY_THRESHOLD_SEC = 60;

export const HOME_COORDINATES = {
  latitude: 6.927079,
  longitude: 79.861244,
  geofenceRadiusMeters: 50,
};

export const HARVEST_THRESHOLD_KG = 4.2;
export const LOAD_CELL_MAX_KG = 5.0;

export const DEMO_USER: AuthUser = {
  id: 'demo-user',
  name: 'Beekeeper Demo',
  email: 'beekeeper@apisguard.io',
};

export const DEFAULT_SETTINGS: HiveSettings = {
  homeLatitude: HOME_COORDINATES.latitude,
  homeLongitude: HOME_COORDINATES.longitude,
  geofenceRadiusMeters: HOME_COORDINATES.geofenceRadiusMeters,
  geofenceMode: 'circle',
  geofencePolygon: [],
  maxTempThreshold: 36.0,
  minTempThreshold: 30.0,
  minHumidityThreshold: 45.0,
  maxHumidityThreshold: 75.0,
  heatMapMinTemp: 31.5,
  heatMapIdealLowTemp: 34.5,
  heatMapIdealHighTemp: 35.6,
  heatMapHotTemp: 36.2,
  rapidWeightLossKg: 0.5,
  harvestWeightKg: HARVEST_THRESHOLD_KG,
  scaleTareOffset: 0,
  minBeeTraffic: 10,
  tamperTiltDeg: 10.0,
  fallTiltDeg: 35.0,
  lowBatteryPct: 20,
};

export const INITIAL_ACTUATORS: ActuatorState = {
  entranceGate: {
    position: 'OPEN',
    angle: 0,
    ackStatus: 'idle',
  },
  syrupDispenser: {
    isDispensing: false,
    mode: 'AUTO',
    durationSec: 5,
    lastDispensedAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    ackStatus: 'idle',
  },
  mistSprayer: {
    isSpraying: false,
    mode: 'AUTO',
    durationSec: 3,
    cooldownSec: 30,
    lastSprayedAt: null,
    ackStatus: 'idle',
  },
};

export const MOCK_TELEMETRY: LiveTelemetry = {
  timestamp: Math.floor(Date.now() / 1000),
  metrics: {
    temperature: 34.8,
    humidity: 58.2,
    thermalProbes: {
      top: 35.6,
      middle: 34.9,
      bottom: 33.2,
    },
    weightKg: 3.85,
    dailyWeightDeltaKg: 0.24,
    harvestReady: false,
    beesIn: 142,
    beesOut: 136,
    motion: {
      tiltDeg: 0.4,
      theftAlert: false,
      fallDetected: false,
    },
  },
  location: {
    latitude: 6.927125,
    longitude: 79.861282,
    altitudeMeters: 14.5,
    satellites: 9,
    isGeofenceSafe: true,
  },
  device: {
    batteryPct: 92,
    batteryVoltage: 12.42,
    batteryCurrentMa: 215,
    wifiRssi: -65,
    online: true,
  },
};

export const MOCK_ALERTS: HiveAlert[] = [
  {
    id: 'mock-alert-1',
    alertType: 'HIGH_TEMP',
    severity: 'warning',
    message: 'Upper honey super probe peaked near 35.8 °C — monitor brood ventilation.',
    isResolved: false,
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
];

export const MOCK_LOGS: ActivityLogEntry[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    category: 'system',
    message: 'Telemetry snapshot synced (DHT22, 3x DS18B20, HX711, NEO-6M GPS)',
    status: 'acknowledged',
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    category: 'alert',
    message: 'HIGH TEMP: Upper honey super probe peaked near 35.8 °C',
    status: 'sent',
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
    category: 'actuator',
    message: 'Entrance gate moved to OPEN (0°)',
    status: 'acknowledged',
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    category: 'actuator',
    message: 'Sugar syrup auto-feed set to AUTO',
    status: 'acknowledged',
  },
  {
    id: 'log-5',
    timestamp: new Date(Date.now() - 68 * 60 * 1000).toISOString(),
    category: 'system',
    message: 'GPS geofence verified — Hive 01 within 50 m safe zone',
    status: 'acknowledged',
  },
];

const GRANULARITY_STEP_MS: Record<HistoryGranularity, number> = {
  seconds: 5 * 1000,
  minutes: 5 * 60 * 1000,
  hourly: 60 * 60 * 1000,
  daily: 24 * 60 * 60 * 1000,
  weekly: 7 * 24 * 60 * 60 * 1000,
  monthly: 30 * 24 * 60 * 60 * 1000,
  yearly: 365 * 24 * 60 * 60 * 1000,
};

function formatRangeLabel(date: Date, range: HistoryGranularity): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  if (range === 'seconds') {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }
  if (range === 'minutes' || range === 'hourly') {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  if (range === 'daily' || range === 'weekly') {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
  if (range === 'monthly') {
    return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
  }
  return String(date.getFullYear());
}

export function buildMockHistory(range: HistoryGranularity): HistoricalPoint[] {
  const count = 20;
  const now = Date.now();
  const stepMs = GRANULARITY_STEP_MS[range];

  return Array.from({ length: count }, (_, idx) => {
    const t = new Date(now - (count - 1 - idx) * stepMs);
    const wave = Math.sin((idx / count) * Math.PI * 2);
    const drift = idx / (count - 1);

    const temperature = Number((34.4 + wave * 0.9 + drift * 0.3).toFixed(2));
    const humidity = Number((59.0 - wave * 4.5).toFixed(1));
    const tempTop = Number((temperature + 0.7 + Math.cos(idx * 0.6) * 0.25).toFixed(2));
    const tempMiddle = Number((temperature + 0.1).toFixed(2));
    const tempBottom = Number((temperature - 1.4 - Math.sin(idx * 0.4) * 0.4).toFixed(2));
    const weightKg = Number((3.61 + drift * 0.24 + wave * 0.04).toFixed(2));
    const beesIn = Math.round(115 + drift * 27 + Math.max(0, wave * 18));
    const beesOut = Math.round(110 + drift * 26 + Math.max(0, wave * 15));

    return {
      recordedAt: t.toISOString(),
      label: formatRangeLabel(t, range),
      weightKg,
      temperature,
      humidity,
      tempTop,
      tempMiddle,
      tempBottom,
      beesIn,
      beesOut,
    };
  });
}
