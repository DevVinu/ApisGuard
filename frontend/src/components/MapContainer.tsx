// Leaflet map canvas with Carto Voyager / Esri Satellite layers, hive marker, and clickable geofence circle.
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapContainerProps {
  latitude: number;
  longitude: number;
  homeLat: number;
  homeLng: number;
  geofenceRadiusMeters: number;
  isGeofenceSafe: boolean;
  mapType: 'roadmap' | 'hybrid';
  isEditingGeofence?: boolean;
  onSelectHomeCenter?: (lat: number, lng: number) => void;
}

const VOYAGER_TILES = 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png';
const SATELLITE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

export const MapContainer: React.FC<MapContainerProps> = ({
  latitude,
  longitude,
  homeLat,
  homeLng,
  geofenceRadiusMeters,
  isGeofenceSafe,
  mapType,
  isEditingGeofence = false,
  onSelectHomeCenter,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const hiveMarkerRef = useRef<L.CircleMarker | null>(null);
  const homeMarkerRef = useRef<L.CircleMarker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const clickHandlerRef = useRef(onSelectHomeCenter);
  const isEditingRef = useRef(isEditingGeofence);

  clickHandlerRef.current = onSelectHomeCenter;
  isEditingRef.current = isEditingGeofence;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: 17,
      zoomControl: true,
    });

    const tile = L.tileLayer(mapType === 'hybrid' ? SATELLITE_TILES : VOYAGER_TILES, {
      maxZoom: 19,
      attribution:
        mapType === 'hybrid' ? '&copy; Esri' : '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);

    const circle = L.circle([homeLat, homeLng], {
      radius: geofenceRadiusMeters,
      color: isGeofenceSafe ? '#10b981' : '#f43f5e',
      fillColor: isGeofenceSafe ? '#10b981' : '#f43f5e',
      fillOpacity: 0.14,
      weight: 2,
    }).addTo(map);

    const homeMarker = L.circleMarker([homeLat, homeLng], {
      radius: 5,
      color: '#10b981',
      weight: 2,
      fillColor: '#ffffff',
      fillOpacity: 1,
    })
      .bindTooltip('Safe Zone Center', { direction: 'bottom' })
      .addTo(map);

    const hiveMarker = L.circleMarker([latitude, longitude], {
      radius: 8,
      color: '#ffffff',
      weight: 2,
      fillColor: '#f59e0b',
      fillOpacity: 1,
    })
      .bindTooltip('ApisGuard Hive 01', { direction: 'top' })
      .addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (isEditingRef.current && clickHandlerRef.current) {
        clickHandlerRef.current(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6))
        );
      }
    });

    mapRef.current = map;
    tileRef.current = tile;
    circleRef.current = circle;
    homeMarkerRef.current = homeMarker;
    hiveMarkerRef.current = hiveMarker;

    return () => {
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      circleRef.current = null;
      homeMarkerRef.current = null;
      hiveMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileRef.current) {
      map.removeLayer(tileRef.current);
    }

    tileRef.current = L.tileLayer(mapType === 'hybrid' ? SATELLITE_TILES : VOYAGER_TILES, {
      maxZoom: 19,
      attribution:
        mapType === 'hybrid' ? '&copy; Esri' : '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);
  }, [mapType]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    hiveMarkerRef.current?.setLatLng([latitude, longitude]);
    if (!isEditingGeofence) {
      map.panTo([latitude, longitude], { animate: true });
    }

    homeMarkerRef.current?.setLatLng([homeLat, homeLng]);
    circleRef.current?.setLatLng([homeLat, homeLng]);
    circleRef.current?.setRadius(geofenceRadiusMeters);
    circleRef.current?.setStyle({
      color: isGeofenceSafe ? '#10b981' : '#f43f5e',
      fillColor: isGeofenceSafe ? '#10b981' : '#f43f5e',
      dashArray: isEditingGeofence ? '6 4' : '',
    });

    const timer = window.setTimeout(() => map.invalidateSize(), 60);
    return () => window.clearTimeout(timer);
  }, [
    latitude,
    longitude,
    homeLat,
    homeLng,
    geofenceRadiusMeters,
    isGeofenceSafe,
    isEditingGeofence,
  ]);

  return (
    <div
      ref={containerRef}
      className={`relative z-0 w-full h-[290px] min-h-[290px] shrink-0 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 ${
        isEditingGeofence ? 'cursor-crosshair ring-2 ring-[var(--ll-marker)]' : ''
      }`}
    />
  );
};
