// Live GPS & anti-theft card: renders Leaflet map, geofence status badge, and interactive Edit Fence controls.
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import type { GeofenceSettings } from '../types/telemetry';
import { formatCoordinates } from '../utils/formatters';
import { calculateDistanceMeters, isInsideGeofence } from '../utils/geofence';
import { InkFrame } from './InkFrame';
import { MapContainer } from './MapContainer';

interface HiveGoogleMapProps {
  latitude: number;
  longitude: number;
  homeLat: number;
  homeLng: number;
  geofenceRadiusMeters: number;
  satellites: number;
  altitudeMeters: number;
  onSaveGeofence: (next: GeofenceSettings) => Promise<void> | void;
}

export const HiveGoogleMap: React.FC<HiveGoogleMapProps> = (props) => {
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [isEditing, setIsEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [draftHomeLat, setDraftHomeLat] = useState(props.homeLat);
  const [draftHomeLng, setDraftHomeLng] = useState(props.homeLng);
  const [draftRadius, setDraftRadius] = useState(props.geofenceRadiusMeters);

  useEffect(() => {
    if (!isEditing) {
      setDraftHomeLat(props.homeLat);
      setDraftHomeLng(props.homeLng);
      setDraftRadius(props.geofenceRadiusMeters);
    }
  }, [props.homeLat, props.homeLng, props.geofenceRadiusMeters, isEditing]);

  const activeHomeLat = isEditing ? draftHomeLat : props.homeLat;
  const activeHomeLng = isEditing ? draftHomeLng : props.homeLng;
  const activeRadius = isEditing ? draftRadius : props.geofenceRadiusMeters;

  const distanceFromHome = calculateDistanceMeters(
    props.latitude,
    props.longitude,
    activeHomeLat,
    activeHomeLng
  );
  const isGeofenceSafe = isInsideGeofence(
    props.latitude,
    props.longitude,
    activeHomeLat,
    activeHomeLng,
    activeRadius
  );
  const googleMapsUrl = `https://www.google.com/maps?q=${props.latitude},${props.longitude}`;

  const handleSave = async () => {
    await props.onSaveGeofence({
      homeLatitude: draftHomeLat,
      homeLongitude: draftHomeLng,
      geofenceRadiusMeters: draftRadius,
    });
    setIsEditing(false);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 3000);
  };

  return (
    <div className="relative isolate ll-paper p-4 flex flex-col justify-between gap-3 transition-colors">
      <InkFrame seed={71} strokeWidth={1.8} doublePass className="text-[var(--ll-ink)]" />

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-hand font-bold text-[var(--ll-ink)] flex items-center gap-2 text-lg sm:text-xl">
            <Icon icon="lucide:navigation" className="w-4 h-4 text-[var(--ll-marker)]" />
            Live GPS &amp; Anti-Theft
          </h2>
          <p className="text-xs text-[var(--ll-ink-muted)] mt-0.5">
            {formatCoordinates(props.latitude, props.longitude)}
          </p>
        </div>

        <span
          className={`relative isolate inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold ${
            isGeofenceSafe
              ? 'bg-[var(--ll-sticky-green)] text-[var(--ll-green)]'
              : 'bg-[var(--ll-sticky-pink)] text-[var(--ll-red)] animate-bounce'
          }`}
        >
          <InkFrame seed={72} strokeWidth={1.3} className="text-[var(--ll-ink)]" />
          <Icon
            icon={isGeofenceSafe ? 'lucide:shield-check' : 'lucide:shield-alert'}
            className="w-3.5 h-3.5"
          />
          {isGeofenceSafe ? `Within ${activeRadius}m Zone` : 'GEOFENCE BREACH'}
        </span>
      </div>

      <MapContainer
        latitude={props.latitude}
        longitude={props.longitude}
        homeLat={activeHomeLat}
        homeLng={activeHomeLng}
        geofenceRadiusMeters={activeRadius}
        isGeofenceSafe={isGeofenceSafe}
        mapType={mapType}
        isEditingGeofence={isEditing}
        onSelectHomeCenter={(lat, lng) => {
          setDraftHomeLat(lat);
          setDraftHomeLng(lng);
        }}
      />

      {isEditing && (
        <div className="p-3 rounded-lg bg-[var(--ll-slip)] border-2 border-dashed border-[var(--ll-marker)] space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-hand font-bold text-sm text-[var(--ll-ink)]">
              Click anywhere on the map to move the Safe Zone center
            </span>
            <button
              type="button"
              onClick={() => {
                setDraftHomeLat(props.latitude);
                setDraftHomeLng(props.longitude);
              }}
              className="px-2.5 py-1 rounded bg-[var(--ll-paper-shade)] hover:bg-[var(--ll-hi)] text-[var(--ll-ink)] font-semibold border border-[var(--ll-pencil-mark)]"
            >
              Use Hive GPS
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="geofence-radius-slider" className="text-[var(--ll-ink-muted)]">
              Radius: <strong className="text-[var(--ll-ink)]">{draftRadius} m</strong>
            </label>
            <input
              id="geofence-radius-slider"
              type="range"
              min={10}
              max={500}
              step={5}
              value={draftRadius}
              onChange={(e) => setDraftRadius(Number(e.target.value))}
              className="flex-1 min-w-[140px] accent-[var(--ll-marker)]"
            />
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-2.5 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-[var(--ll-ink-muted)] font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="relative isolate px-3 py-1 bg-[var(--ll-sticky-green)] text-[var(--ll-green)] font-bold ll-btn"
              >
                <InkFrame seed={78} strokeWidth={1.2} className="text-[var(--ll-green)]" />
                Save Fence
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--ll-ink-muted)]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Icon icon="lucide:satellite" className="w-3.5 h-3.5" />
            {props.satellites} sats
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon icon="lucide:mountain" className="w-3.5 h-3.5" />
            {props.altitudeMeters.toFixed(1)} m alt
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon icon="lucide:radar" className="w-3.5 h-3.5" />
            {distanceFromHome.toFixed(1)} m from base
          </span>
          {justSaved && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--ll-sticky-green)] text-[var(--ll-green)] font-semibold">
              <Icon icon="lucide:check" className="w-3 h-3" />
              Fence saved ({props.geofenceRadiusMeters} m)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className={`relative isolate inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold ll-btn ${
              isEditing
                ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                : 'bg-[var(--ll-slip)] hover:bg-[var(--ll-paper-shade)] text-[var(--ll-ink)]'
            }`}
          >
            <InkFrame seed={75} strokeWidth={1.4} className="text-[var(--ll-ink)]" />
            <Icon icon="lucide:crosshair" className="w-3.5 h-3.5" />
            {isEditing ? 'Editing...' : 'Edit Fence'}
          </button>
          <button
            type="button"
            onClick={() => setMapType((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))}
            className="relative isolate inline-flex items-center gap-1 px-2.5 py-1.5 bg-[var(--ll-slip)] hover:bg-[var(--ll-paper-shade)] text-[var(--ll-ink)] font-semibold ll-btn"
          >
            <InkFrame seed={73} strokeWidth={1.4} className="text-[var(--ll-ink)]" />
            <Icon icon="lucide:layers" className="w-3.5 h-3.5" />
            {mapType === 'roadmap' ? 'Satellite' : 'Map'}
          </button>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="relative isolate inline-flex items-center gap-1 px-2.5 py-1.5 bg-[var(--ll-hi)]/75 hover:bg-[var(--ll-hi)] text-[var(--ll-ink)] font-semibold ll-btn"
          >
            <InkFrame seed={74} strokeWidth={1.4} className="text-[var(--ll-ink)]" />
            <Icon icon="lucide:external-link" className="w-3.5 h-3.5" />
            Open in Google Maps
          </a>
        </div>
      </div>
    </div>
  );
};
