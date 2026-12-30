// Live GPS & anti-theft card with Circle vs. Polygon geofence mapping, area readout, GPS trail, and auto-fit bounds.
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import type { GeofenceMode, GeofenceSettings, LatLngPoint } from '../types/telemetry';
import { formatCoordinates } from '../utils/formatters';
import {
  calculateCircleAreaSqm,
  calculateDistanceMeters,
  calculatePolygonAreaSqm,
  formatArea,
  isInsideActiveGeofence,
  MAX_GEOFENCE_VERTICES,
} from '../utils/geofence';
import { InkFrame } from './InkFrame';
import { MapContainer } from './MapContainer';

interface HiveGoogleMapProps {
  latitude: number;
  longitude: number;
  homeLat: number;
  homeLng: number;
  geofenceRadiusMeters: number;
  geofenceMode?: GeofenceMode;
  geofencePolygon?: LatLngPoint[];
  gpsTrail?: LatLngPoint[];
  hiveName?: string;
  satellites: number;
  altitudeMeters: number;
  onSaveGeofence: (next: GeofenceSettings) => Promise<void> | void;
}

export const HiveGoogleMap: React.FC<HiveGoogleMapProps> = (props) => {
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [isEditing, setIsEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [fitSignal, setFitSignal] = useState(0);

  const [draftMode, setDraftMode] = useState<GeofenceMode>(props.geofenceMode ?? 'circle');
  const [draftHomeLat, setDraftHomeLat] = useState(props.homeLat);
  const [draftHomeLng, setDraftHomeLng] = useState(props.homeLng);
  const [draftRadius, setDraftRadius] = useState(props.geofenceRadiusMeters);
  const [draftPolygon, setDraftPolygon] = useState<LatLngPoint[]>(props.geofencePolygon ?? []);

  useEffect(() => {
    if (!isEditing) {
      setDraftMode(props.geofenceMode ?? 'circle');
      setDraftHomeLat(props.homeLat);
      setDraftHomeLng(props.homeLng);
      setDraftRadius(props.geofenceRadiusMeters);
      setDraftPolygon(props.geofencePolygon ?? []);
    }
  }, [
    props.geofenceMode,
    props.homeLat,
    props.homeLng,
    props.geofenceRadiusMeters,
    props.geofencePolygon,
    isEditing,
  ]);

  const activeMode = isEditing ? draftMode : (props.geofenceMode ?? 'circle');
  const activeHomeLat = isEditing ? draftHomeLat : props.homeLat;
  const activeHomeLng = isEditing ? draftHomeLng : props.homeLng;
  const activeRadius = isEditing ? draftRadius : props.geofenceRadiusMeters;
  const activePolygon = isEditing ? draftPolygon : (props.geofencePolygon ?? []);

  const distanceFromHome = calculateDistanceMeters(
    props.latitude,
    props.longitude,
    activeHomeLat,
    activeHomeLng
  );
  const isGeofenceSafe = isInsideActiveGeofence(props.latitude, props.longitude, {
    homeLatitude: activeHomeLat,
    homeLongitude: activeHomeLng,
    geofenceRadiusMeters: activeRadius,
    geofenceMode: activeMode,
    geofencePolygon: activePolygon,
  });

  const areaSqm =
    activeMode === 'polygon' && activePolygon.length >= 3
      ? calculatePolygonAreaSqm(activePolygon)
      : calculateCircleAreaSqm(activeRadius);

  const googleMapsUrl = `https://www.google.com/maps?q=${props.latitude},${props.longitude}`;
  const canSavePolygon = draftMode !== 'polygon' || draftPolygon.length >= 3;

  const handleSave = async () => {
    if (!canSavePolygon) return;
    await props.onSaveGeofence({
      homeLatitude: draftHomeLat,
      homeLongitude: draftHomeLng,
      geofenceRadiusMeters: draftRadius,
      geofenceMode: draftMode,
      geofencePolygon: draftPolygon,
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
          {isGeofenceSafe
            ? activeMode === 'polygon'
              ? `Inside Polygon (${activePolygon.length} pts)`
              : `Within ${activeRadius}m Zone`
            : 'GEOFENCE BREACH'}
        </span>
      </div>

      <MapContainer
        latitude={props.latitude}
        longitude={props.longitude}
        homeLat={activeHomeLat}
        homeLng={activeHomeLng}
        geofenceRadiusMeters={activeRadius}
        geofenceMode={activeMode}
        geofencePolygon={activePolygon}
        gpsTrail={props.gpsTrail}
        hiveName={props.hiveName}
        isGeofenceSafe={isGeofenceSafe}
        mapType={mapType}
        isEditingGeofence={isEditing}
        fitSignal={fitSignal}
        onSelectHomeCenter={(lat, lng) => {
          setDraftHomeLat(lat);
          setDraftHomeLng(lng);
        }}
        onAddPolygonPoint={(pt) => {
          setDraftPolygon((prev) =>
            prev.length >= MAX_GEOFENCE_VERTICES ? prev : [...prev, pt]
          );
        }}
        onMovePolygonPoint={(index, pt) => {
          setDraftPolygon((prev) => prev.map((existing, i) => (i === index ? pt : existing)));
        }}
      />

      {isEditing && (
        <div className="p-3 rounded-lg bg-[var(--ll-slip)] border-2 border-dashed border-[var(--ll-marker)] space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Circle vs Polygon Mode Toggle */}
            <div className="inline-flex gap-1 rounded-md bg-[var(--ll-paper-shade)] p-0.5 border border-[var(--ll-pencil-mark)]">
              <button
                type="button"
                onClick={() => setDraftMode('circle')}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                  draftMode === 'circle'
                    ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                    : 'text-[var(--ll-ink-muted)]'
                }`}
              >
                Circle Radius
              </button>
              <button
                type="button"
                onClick={() => setDraftMode('polygon')}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                  draftMode === 'polygon'
                    ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                    : 'text-[var(--ll-ink-muted)]'
                }`}
              >
                Polygon Area
              </button>
            </div>

            <span className="text-[11px] font-semibold text-[var(--ll-ink-muted)]">
              Area: <strong className="text-[var(--ll-ink)]">{formatArea(areaSqm)}</strong>
            </span>
          </div>

          {draftMode === 'circle' ? (
            <>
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
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-hand font-bold text-sm text-[var(--ll-ink)]">
                Click map to add corners ({draftPolygon.length}/{MAX_GEOFENCE_VERTICES}) — drag dots to adjust
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={draftPolygon.length === 0}
                  onClick={() => setDraftPolygon((prev) => prev.slice(0, -1))}
                  className="px-2 py-1 rounded bg-[var(--ll-paper-shade)] border border-[var(--ll-pencil-mark)] text-[var(--ll-ink)] font-semibold disabled:opacity-40"
                >
                  Undo
                </button>
                <button
                  type="button"
                  disabled={draftPolygon.length === 0}
                  onClick={() => setDraftPolygon([])}
                  className="px-2 py-1 rounded bg-[var(--ll-sticky-pink)] border border-[var(--ll-red)] text-[var(--ll-red)] font-semibold disabled:opacity-40"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            {draftMode === 'polygon' && draftPolygon.length < 3 ? (
              <span className="text-[11px] font-semibold text-[var(--ll-red)]">
                Add at least 3 corners to save polygon
              </span>
            ) : (
              <span className="text-[11px] text-[var(--ll-ink-muted)]">
                Changes save to Firebase for this hive
              </span>
            )}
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
                disabled={!canSavePolygon}
                onClick={handleSave}
                className="relative isolate px-3 py-1 bg-[var(--ll-sticky-green)] text-[var(--ll-green)] font-bold ll-btn disabled:opacity-40"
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
          <span className="inline-flex items-center gap-1">
            <Icon icon="lucide:pentagon" className="w-3.5 h-3.5" />
            {formatArea(areaSqm)}
          </span>
          {justSaved && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--ll-sticky-green)] text-[var(--ll-green)] font-semibold">
              <Icon icon="lucide:check" className="w-3 h-3" />
              Fence saved
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFitSignal((s) => s + 1)}
            title="Fit map to geofence and hive"
            className="relative isolate inline-flex items-center gap-1 px-2.5 py-1.5 bg-[var(--ll-slip)] hover:bg-[var(--ll-paper-shade)] text-[var(--ll-ink)] font-semibold ll-btn"
          >
            <InkFrame seed={76} strokeWidth={1.4} className="text-[var(--ll-ink)]" />
            <Icon icon="lucide:maximize-2" className="w-3.5 h-3.5" />
            Fit
          </button>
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
            Google Maps
          </a>
        </div>
      </div>
    </div>
  );
};
