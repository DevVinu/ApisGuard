// Leaflet map with Circle & Polygon geofencing, draggable vertices, GPS breach trail, and auto-fit bounds.
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { GeofenceMode, LatLngPoint } from '../types/telemetry';

interface MapContainerProps {
  latitude: number;
  longitude: number;
  homeLat: number;
  homeLng: number;
  geofenceRadiusMeters: number;
  geofenceMode: GeofenceMode;
  geofencePolygon: LatLngPoint[];
  gpsTrail?: LatLngPoint[];
  hiveName?: string;
  isGeofenceSafe: boolean;
  mapType: 'roadmap' | 'hybrid';
  isEditingGeofence?: boolean;
  fitSignal?: number;
  onSelectHomeCenter?: (lat: number, lng: number) => void;
  onAddPolygonPoint?: (point: LatLngPoint) => void;
  onMovePolygonPoint?: (index: number, point: LatLngPoint) => void;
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
  geofenceMode,
  geofencePolygon,
  gpsTrail = [],
  hiveName = 'ApisGuard Hive',
  isGeofenceSafe,
  mapType,
  isEditingGeofence = false,
  fitSignal = 0,
  onSelectHomeCenter,
  onAddPolygonPoint,
  onMovePolygonPoint,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const hiveMarkerRef = useRef<L.CircleMarker | null>(null);
  const homeMarkerRef = useRef<L.CircleMarker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const polygonRef = useRef<L.Polygon | null>(null);
  const trailRef = useRef<L.Polyline | null>(null);
  const vertexMarkersRef = useRef<L.Marker[]>([]);

  const clickHandlerRef = useRef(onSelectHomeCenter);
  const addPointRef = useRef(onAddPolygonPoint);
  const movePointRef = useRef(onMovePolygonPoint);
  const isEditingRef = useRef(isEditingGeofence);
  const modeRef = useRef(geofenceMode);

  clickHandlerRef.current = onSelectHomeCenter;
  addPointRef.current = onAddPolygonPoint;
  movePointRef.current = onMovePolygonPoint;
  isEditingRef.current = isEditingGeofence;
  modeRef.current = geofenceMode;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: 17,
      zoomControl: true,
    });

    const tile = L.tileLayer(mapType === 'hybrid' ? SATELLITE_TILES : VOYAGER_TILES, {
      maxZoom: 19,
      attribution: mapType === 'hybrid' ? '&copy; Esri' : '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);

    const circle = L.circle([homeLat, homeLng], {
      radius: geofenceRadiusMeters,
      color: isGeofenceSafe ? '#10b981' : '#f43f5e',
      fillColor: isGeofenceSafe ? '#10b981' : '#f43f5e',
      fillOpacity: 0.14,
      weight: 2,
    });

    const polygon = L.polygon([], {
      color: isGeofenceSafe ? '#10b981' : '#f43f5e',
      fillColor: isGeofenceSafe ? '#10b981' : '#f43f5e',
      fillOpacity: 0.14,
      weight: 2,
    });

    const trail = L.polyline([], {
      color: '#f59e0b',
      weight: 2.5,
      opacity: 0.85,
      dashArray: '4 4',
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
      .bindTooltip(hiveName, { direction: 'top' })
      .addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!isEditingRef.current) return;
      const point = {
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      };
      if (modeRef.current === 'polygon') {
        addPointRef.current?.(point);
      } else {
        clickHandlerRef.current?.(point.lat, point.lng);
      }
    });

    mapRef.current = map;
    tileRef.current = tile;
    circleRef.current = circle;
    polygonRef.current = polygon;
    trailRef.current = trail;
    homeMarkerRef.current = homeMarker;
    hiveMarkerRef.current = hiveMarker;

    return () => {
      vertexMarkersRef.current.forEach((m) => m.remove());
      vertexMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      circleRef.current = null;
      polygonRef.current = null;
      trailRef.current = null;
      homeMarkerRef.current = null;
      hiveMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileRef.current) map.removeLayer(tileRef.current);
    tileRef.current = L.tileLayer(mapType === 'hybrid' ? SATELLITE_TILES : VOYAGER_TILES, {
      maxZoom: 19,
      attribution: mapType === 'hybrid' ? '&copy; Esri' : '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);
  }, [mapType]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const color = isGeofenceSafe ? '#10b981' : '#f43f5e';
    hiveMarkerRef.current?.setLatLng([latitude, longitude]);
    hiveMarkerRef.current?.setTooltipContent(hiveName);
    if (!isEditingGeofence && fitSignal === 0) {
      map.panTo([latitude, longitude], { animate: true });
    }

    trailRef.current?.setLatLngs(gpsTrail.map((p) => [p.lat, p.lng]));
    trailRef.current?.setStyle({ color: isGeofenceSafe ? '#f59e0b' : '#f43f5e' });

    // Toggle Circle vs Polygon overlays
    const circle = circleRef.current;
    const polygon = polygonRef.current;
    const homeMarker = homeMarkerRef.current;

    if (geofenceMode === 'polygon') {
      if (circle && map.hasLayer(circle)) map.removeLayer(circle);
      if (homeMarker && map.hasLayer(homeMarker)) map.removeLayer(homeMarker);
      if (polygon) {
        polygon.setLatLngs(geofencePolygon.map((p) => [p.lat, p.lng]));
        polygon.setStyle({
          color,
          fillColor: color,
          dashArray: isEditingGeofence ? '6 4' : '',
        });
        if (!map.hasLayer(polygon)) polygon.addTo(map);
      }
    } else {
      if (polygon && map.hasLayer(polygon)) map.removeLayer(polygon);
      if (homeMarker) {
        homeMarker.setLatLng([homeLat, homeLng]);
        if (!map.hasLayer(homeMarker)) homeMarker.addTo(map);
      }
      if (circle) {
        circle.setLatLng([homeLat, homeLng]);
        circle.setRadius(geofenceRadiusMeters);
        circle.setStyle({
          color,
          fillColor: color,
          dashArray: isEditingGeofence ? '6 4' : '',
        });
        if (!map.hasLayer(circle)) circle.addTo(map);
      }
    }

    // Draggable vertex markers when editing polygon
    vertexMarkersRef.current.forEach((m) => m.remove());
    vertexMarkersRef.current = [];
    if (isEditingGeofence && geofenceMode === 'polygon') {
      geofencePolygon.forEach((pt, idx) => {
        const icon = L.divIcon({
          className: 'ag-vertex-dot',
          html: `<div style="width:14px;height:14px;border-radius:9999px;background:#f59e0b;border:2px solid #ffffff;box-shadow:0 1px 3px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;color:#111;">${idx + 1}</div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        const marker = L.marker([pt.lat, pt.lng], { draggable: true, icon }).addTo(map);
        marker.on('dragend', () => {
          const next = marker.getLatLng();
          movePointRef.current?.(idx, {
            lat: Number(next.lat.toFixed(6)),
            lng: Number(next.lng.toFixed(6)),
          });
        });
        vertexMarkersRef.current.push(marker);
      });
    }

    const timer = window.setTimeout(() => map.invalidateSize(), 60);
    return () => window.clearTimeout(timer);
  }, [
    latitude,
    longitude,
    homeLat,
    homeLng,
    geofenceRadiusMeters,
    geofenceMode,
    geofencePolygon,
    gpsTrail,
    hiveName,
    isGeofenceSafe,
    isEditingGeofence,
    fitSignal,
  ]);

  // Auto-fit bounds button trigger
  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitSignal === 0) return;

    const bounds = L.latLngBounds([[latitude, longitude]]);
    if (geofenceMode === 'polygon' && geofencePolygon.length >= 2) {
      geofencePolygon.forEach((p) => bounds.extend([p.lat, p.lng]));
    } else if (circleRef.current) {
      bounds.extend(circleRef.current.getBounds());
    }
    gpsTrail.forEach((p) => bounds.extend([p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [24, 24], maxZoom: 19 });
  }, [fitSignal]);

  return (
    <div
      ref={containerRef}
      className={`relative z-0 w-full h-[290px] min-h-[290px] shrink-0 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 ${
        isEditingGeofence ? 'cursor-crosshair ring-2 ring-[var(--ll-marker)]' : ''
      }`}
    />
  );
};
