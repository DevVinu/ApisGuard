// Display formatting helpers for temperature, weight, GPS coordinates, time, staleness, and Wi-Fi strength.
export function formatTemp(value: number): string {
  return `${value.toFixed(1)} °C`;
}

export function formatWeight(value: number): string {
  return `${value.toFixed(2)} kg`;
}

export function formatSignedWeight(delta: number): string {
  const sign = delta >= 0 ? '+' : '';
  return `${sign}${delta.toFixed(2)} kg`;
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(6)}° ${latDir}, ${Math.abs(lng).toFixed(6)}° ${lngDir}`;
}

export function formatTimeShort(isoOrTimestamp: string | number): string {
  const date =
    typeof isoOrTimestamp === 'number'
      ? new Date(isoOrTimestamp * 1000)
      : new Date(isoOrTimestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getWifiLabel(rssi: number): string {
  if (rssi >= -60) return 'Excellent';
  if (rssi >= -70) return 'Good';
  if (rssi >= -80) return 'Fair';
  return 'Weak';
}

export function isTelemetryStale(
  timestampSec: number | null | undefined,
  thresholdSec = 60,
  nowMs = Date.now()
): boolean {
  if (!timestampSec || !Number.isFinite(timestampSec)) return true;
  const ageSec = nowMs / 1000 - timestampSec;
  return ageSec > thresholdSec;
}

export function formatLastSeen(
  timestampSec: number | null | undefined,
  nowMs = Date.now()
): string {
  if (!timestampSec || !Number.isFinite(timestampSec)) return 'Never';
  const ageSec = Math.max(0, Math.floor(nowMs / 1000 - timestampSec));
  if (ageSec < 5) return 'Just now';
  if (ageSec < 60) return `${ageSec}s ago`;
  const ageMin = Math.floor(ageSec / 60);
  if (ageMin < 60) return `${ageMin}m ago`;
  const ageHr = Math.floor(ageMin / 60);
  if (ageHr < 24) return `${ageHr}h ago`;
  const ageDays = Math.floor(ageHr / 24);
  return `${ageDays}d ago`;
}
