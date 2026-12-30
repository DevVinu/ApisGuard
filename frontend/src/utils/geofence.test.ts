import { describe, expect, it } from 'vitest';
import {
  calculateCircleAreaSqm,
  calculateDistanceMeters,
  calculatePolygonAreaSqm,
  formatArea,
  isInsideActiveGeofence,
  isPointInPolygon,
} from './geofence';

describe('geofence utilities', () => {
  const home = { lat: 6.927079, lng: 79.861244 };

  it('returns 0 distance for identical coordinates', () => {
    expect(calculateDistanceMeters(home.lat, home.lng, home.lat, home.lng)).toBeCloseTo(0, 4);
  });

  it('evaluates point-in-polygon accurately via ray casting', () => {
    const square = [
      { lat: 6.926, lng: 79.86 },
      { lat: 6.926, lng: 79.862 },
      { lat: 6.928, lng: 79.862 },
      { lat: 6.928, lng: 79.86 },
    ];
    expect(isPointInPolygon(home.lat, home.lng, square)).toBe(true);
    expect(isPointInPolygon(6.93, 79.861, square)).toBe(false);
    expect(isPointInPolygon(home.lat, home.lng, square.slice(0, 2))).toBe(false);
  });

  it('switches between circle and polygon modes', () => {
    const square = [
      { lat: 6.926, lng: 79.86 },
      { lat: 6.926, lng: 79.862 },
      { lat: 6.928, lng: 79.862 },
      { lat: 6.928, lng: 79.86 },
    ];
    expect(
      isInsideActiveGeofence(home.lat, home.lng, {
        homeLatitude: home.lat,
        homeLongitude: home.lng,
        geofenceRadiusMeters: 10,
        geofenceMode: 'polygon',
        geofencePolygon: square,
      })
    ).toBe(true);
  });

  it('computes and formats circle & polygon areas', () => {
    expect(calculateCircleAreaSqm(50)).toBeCloseTo(7853.98, 1);
    expect(formatArea(500)).toBe('500 m²');
    expect(formatArea(15000)).toContain('ha');
    const square = [
      { lat: 0, lng: 0 },
      { lat: 0, lng: 0.001 },
      { lat: 0.001, lng: 0.001 },
      { lat: 0.001, lng: 0 },
    ];
    expect(calculatePolygonAreaSqm(square)).toBeGreaterThan(10000);
  });
});
