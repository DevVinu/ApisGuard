export type HistoryGranularity =
  | 'seconds'
  | 'minutes'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly';

export interface ThermalProbes {
  top: number;
  middle: number;
  bottom: number;
}

export interface MotionState {
  tiltDeg: number;
  theftAlert: boolean;
  fallDetected: boolean;
}

export interface TelemetryMetrics {
  temperature: number;
  humidity: number;
  thermalProbes: ThermalProbes;
  weightKg: number;
  dailyWeightDeltaKg: number;
  harvestReady: boolean;
  beesIn: number;
  beesOut: number;
  motion: MotionState;
}

export interface TelemetryLocation {
  latitude: number;
  longitude: number;
  altitudeMeters: number;
  satellites: number;
  isGeofenceSafe: boolean;
}

export interface DeviceStatus {
  batteryPct: number;
  batteryVoltage: number;
  batteryCurrentMa: number;
  wifiRssi: number;
  online: boolean;
}

export interface LiveTelemetry {
  timestamp: number;
  metrics: TelemetryMetrics;
  location: TelemetryLocation;
  device: DeviceStatus;
}

export interface HistoricalPoint {
  recordedAt: string;
  label: string;
  weightKg: number;
  temperature: number;
  humidity: number;
  tempTop: number;
  tempMiddle: number;
  tempBottom: number;
  beesIn: number;
  beesOut: number;
}

export type AlertType =
  | 'HIGH_TEMP'
  | 'LOW_TEMP'
  | 'HIGH_HUMIDITY'
  | 'LOW_HUMIDITY'
  | 'THEFT_TAMPER'
  | 'HIVE_FALL'
  | 'RAPID_WEIGHT_LOSS'
  | 'HARVEST_READY'
  | 'GEOFENCE_BREACH'
  | 'LOW_BATTERY';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface HiveAlert {
  id: string;
  alertType: AlertType;
  severity: AlertSeverity;
  message: string;
  isResolved: boolean;
  createdAt: string;
}

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export type GeofenceMode = 'circle' | 'polygon';

export interface GeofenceSettings {
  homeLatitude: number;
  homeLongitude: number;
  geofenceRadiusMeters: number;
  geofenceMode?: GeofenceMode;
  geofencePolygon?: LatLngPoint[];
}

export interface HiveSettings extends GeofenceSettings {
  maxTempThreshold: number;
  minTempThreshold: number;
  minHumidityThreshold: number;
  maxHumidityThreshold: number;
  heatMapMinTemp: number;
  heatMapIdealLowTemp: number;
  heatMapIdealHighTemp: number;
  heatMapHotTemp: number;
  rapidWeightLossKg: number;
  harvestWeightKg: number;
  scaleTareOffset: number;
  minBeeTraffic: number;
  tamperTiltDeg: number;
  fallTiltDeg: number;
  lowBatteryPct: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  category: 'alert' | 'actuator' | 'system';
  message: string;
  status?: 'pending' | 'sent' | 'acknowledged' | 'failed';
}

export interface HiveSummary {
  id: string;
  name: string;
}

export interface AppToast {
  id: string;
  type: 'error' | 'success' | 'info' | 'warning';
  message: string;
}
