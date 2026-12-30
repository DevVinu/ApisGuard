import type { GeofenceSettings, LatLngPoint } from '../types/telemetry';

const EARTH_RADIUS_METERS = 6_371_000;
export const MAX_GEOFENCE_VERTICES = 20;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Calculates great-circle distance in meters between two GPS coordinates.
 */
export function calculateDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

export function isInsideGeofence(
  currentLat: number,
  currentLng: number,
  homeLat: number,
  homeLng: number,
  radiusMeters: number
): boolean {
  return calculateDistanceMeters(currentLat, currentLng, homeLat, homeLng) <= radiusMeters;
}

/**
 * Ray-casting point-in-polygon check (works for convex and concave polygons).
 * Returns false when fewer than 3 vertices are provided.
 */
export function isPointInPolygon(
  lat: number,
  lng: number,
  polygon: LatLngPoint[]
): boolean {
  if (polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi || Number.EPSILON) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Evaluates whether a coordinate is inside the configured geofence (circle or polygon).
 */
export function isInsideActiveGeofence(
  currentLat: number,
  currentLng: number,
  settings: Pick<
    GeofenceSettings,
    'homeLatitude' | 'homeLongitude' | 'geofenceRadiusMeters' | 'geofenceMode' | 'geofencePolygon'
  >
): boolean {
  if (
    settings.geofenceMode === 'polygon' &&
    Array.isArray(settings.geofencePolygon) &&
    settings.geofencePolygon.length >= 3
  ) {
    return isPointInPolygon(currentLat, currentLng, settings.geofencePolygon);
  }
  return isInsideGeofence(
    currentLat,
    currentLng,
    settings.homeLatitude,
    settings.homeLongitude,
    settings.geofenceRadiusMeters
  );
}

/**
 * Estimates the surface area (m²) of a circular geofence.
 */
export function calculateCircleAreaSqm(radiusMeters: number): number {
  if (radiusMeters <= 0) return 0;
  return Math.PI * radiusMeters * radiusMeters;
}

/**
 * Approximates the surface area (m²) of a GPS polygon using local equirectangular projection
 * and the shoelace formula (highly accurate for apiary/farm-scale polygons).
 */
export function calculatePolygonAreaSqm(polygon: LatLngPoint[]): number {
  if (polygon.length < 3) return 0;
  const meanLatRad = toRadians(polygon.reduce((sum, p) => sum + p.lat, 0) / polygon.length);
  const metersPerLat = (Math.PI / 180) * EARTH_RADIUS_METERS;
  const metersPerLng = metersPerLat * Math.cos(meanLatRad);

  let area2 = 0;
  for (let i = 0; i < polygon.length; i++) {
    const curr = polygon[i];
    const next = polygon[(i + 1) % polygon.length];
    const x1 = curr.lng * metersPerLng;
    const y1 = curr.lat * metersPerLat;
    const x2 = next.lng * metersPerLng;
    const y2 = next.lat * metersPerLat;
    area2 += x1 * y2 - x2 * y1;
  }
  return Math.abs(area2) / 2;
}

export function formatArea(areaSqm: number): string {
  if (areaSqm < 10_000) return `${Math.round(areaSqm).toLocaleString()} m²`;
  const hectares = areaSqm / 10_000;
  return `${hectares.toFixed(2)} ha (${(hectares * 2.47105).toFixed(2)} ac)`;
}
