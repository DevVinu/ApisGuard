import { describe, expect, it } from 'vitest';
import {
  formatCoordinates,
  formatLastSeen,
  formatSignedWeight,
  formatTemp,
  formatWeight,
  getWifiLabel,
  isTelemetryStale,
} from './formatters';
import { validateThresholds } from './validation';

describe('formatters', () => {
  it('formats temperature, weight, and coordinates', () => {
    expect(formatTemp(34.86)).toBe('34.9 °C');
    expect(formatWeight(3.854)).toBe('3.85 kg');
    expect(formatSignedWeight(0.24)).toBe('+0.24 kg');
    expect(formatSignedWeight(-0.5)).toBe('-0.50 kg');
    expect(formatCoordinates(6.927079, 79.861244)).toBe('6.927079° N, 79.861244° E');
    expect(getWifiLabel(-55)).toBe('Excellent');
    expect(getWifiLabel(-85)).toBe('Weak');
  });

  it('detects stale telemetry and formats last-seen time', () => {
    const nowMs = 1_700_000_000_000;
    const nowSec = nowMs / 1000;
    expect(isTelemetryStale(nowSec - 20, 60, nowMs)).toBe(false);
    expect(isTelemetryStale(nowSec - 120, 60, nowMs)).toBe(true);
    expect(isTelemetryStale(null, 60, nowMs)).toBe(true);
    expect(formatLastSeen(nowSec - 2, nowMs)).toBe('Just now');
    expect(formatLastSeen(nowSec - 45, nowMs)).toBe('45s ago');
    expect(formatLastSeen(nowSec - 180, nowMs)).toBe('3m ago');
    expect(formatLastSeen(nowSec - 7200, nowMs)).toBe('2h ago');
  });
});

describe('validateThresholds', () => {
  const base = {
    minTemp: 30,
    maxTemp: 36,
    minHumidity: 45,
    maxHumidity: 75,
    heatMapMinTemp: 31.5,
    heatMapIdealLowTemp: 34.5,
    heatMapIdealHighTemp: 35.6,
    heatMapHotTemp: 36.2,
    tamperTiltDeg: 10,
    fallTiltDeg: 35,
    geofenceRadiusMeters: 50,
    lowBatteryPct: 20,
  };

  it('returns null for valid defaults', () => {
    expect(validateThresholds(base)).toBeNull();
  });

  it('rejects inverted ranges', () => {
    expect(validateThresholds({ ...base, minTemp: 37 })).toContain('Min temp');
    expect(validateThresholds({ ...base, minHumidity: 80 })).toContain('Min humidity');
    expect(validateThresholds({ ...base, heatMapIdealLowTemp: 31 })).toContain('Heat Map');
    expect(validateThresholds({ ...base, tamperTiltDeg: 40 })).toContain('Tamper tilt');
    expect(validateThresholds({ ...base, geofenceRadiusMeters: 2 })).toContain('Geofence');
    expect(validateThresholds({ ...base, lowBatteryPct: 95 })).toContain('Low battery');
  });
});
