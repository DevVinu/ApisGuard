// Overview page (/): customizable drag-and-drop, resizable dashboard with per-card & button styling saved to Firebase.
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { ResponsiveGridLayout, useContainerWidth } from 'react-grid-layout';
import { AlertBanner } from '../components/AlertBanner';
import { BeeTrafficCard } from '../components/BeeTrafficCard';
import { BroodTempCard } from '../components/BroodTempCard';
import { DashboardEditorBar } from '../components/DashboardEditorBar';
import { HiveGoogleMap } from '../components/HiveGoogleMap';
import { InkFrame } from '../components/InkFrame';
import { MotionSecurityCard } from '../components/MotionSecurityCard';
import { WeightCard } from '../components/WeightCard';
import { WidgetShell } from '../components/WidgetShell';
import { useDashboardLayout } from '../hooks/useDashboardLayout';
import type { ActuatorState } from '../types/actuator';
import { OVERVIEW_WIDGETS, type OverviewWidgetId } from '../types/layout';
import type { GeofenceSettings, HiveAlert, HiveSettings, LatLngPoint, LiveTelemetry } from '../types/telemetry';

interface OverviewPageProps {
  userId: string;
  hiveName: string;
  telemetry: LiveTelemetry | null;
  gpsTrail: LatLngPoint[];
  actuators: ActuatorState;
  alerts: HiveAlert[];
  settings: HiveSettings;
  onSaveGeofence: (next: GeofenceSettings) => Promise<void> | void;
  onDismissAlert: (id: string) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  userId,
  hiveName,
  telemetry,
  gpsTrail,
  actuators,
  alerts,
  settings,
  onSaveGeofence,
  onDismissAlert,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedWidgetId, setSelectedWidgetId] = useState<OverviewWidgetId | null>(null);
  const { width, containerRef, mounted } = useContainerWidth({ initialWidth: 960 });

  const {
    config,
    isDirty,
    isSaving,
    saveMessage,
    updateLayouts,
    updateWidgetStyle,
    toggleWidgetVisibility,
    saveLayout,
    resetLayout,
  } = useDashboardLayout(userId);

  const visibleWidgetIds = useMemo(
    () =>
      (Object.keys(OVERVIEW_WIDGETS) as OverviewWidgetId[]).filter((id) => {
        if (config.styles[id]?.hidden) return false;
        if (!telemetry && ['map', 'climate', 'weight', 'traffic', 'motion'].includes(id)) {
          return false;
        }
        return true;
      }),
    [config.styles, telemetry]
  );

  const renderWidget = (id: OverviewWidgetId) => {
    switch (id) {
      case 'map':
        return telemetry ? (
          <HiveGoogleMap
            latitude={telemetry.location.latitude}
            longitude={telemetry.location.longitude}
            homeLat={settings.homeLatitude}
            homeLng={settings.homeLongitude}
            geofenceRadiusMeters={settings.geofenceRadiusMeters}
            geofenceMode={settings.geofenceMode}
            geofencePolygon={settings.geofencePolygon}
            gpsTrail={gpsTrail}
            hiveName={hiveName}
            satellites={telemetry.location.satellites}
            altitudeMeters={telemetry.location.altitudeMeters}
            onSaveGeofence={onSaveGeofence}
          />
        ) : null;
      case 'climate':
        return telemetry ? (
          <BroodTempCard
            temperature={telemetry.metrics.temperature}
            humidity={telemetry.metrics.humidity}
            minTemp={settings.minTempThreshold}
            maxTemp={settings.maxTempThreshold}
            minHumidity={settings.minHumidityThreshold}
            maxHumidity={settings.maxHumidityThreshold}
          />
        ) : null;
      case 'weight':
        return telemetry ? (
          <WeightCard
            weightKg={telemetry.metrics.weightKg}
            dailyDeltaKg={telemetry.metrics.dailyWeightDeltaKg}
            harvestReady={telemetry.metrics.harvestReady}
            harvestTargetKg={settings.harvestWeightKg}
            rapidLossKg={settings.rapidWeightLossKg}
          />
        ) : null;
      case 'traffic':
        return telemetry ? (
          <BeeTrafficCard
            beesIn={telemetry.metrics.beesIn}
            beesOut={telemetry.metrics.beesOut}
            minBeeTraffic={settings.minBeeTraffic}
          />
        ) : null;
      case 'motion':
        return telemetry ? (
          <MotionSecurityCard
            motion={telemetry.metrics.motion}
            tamperTiltDeg={settings.tamperTiltDeg}
            fallTiltDeg={settings.fallTiltDeg}
          />
        ) : null;
      case 'gate':
        return (
          <Link
            to="/controls"
            className="w-full h-full p-3.5 flex flex-col justify-center gap-1 ll-btn"
          >
            <div className="flex items-center justify-between text-[var(--ll-ink-muted)] text-xs">
              <span>Entrance Gate</span>
              <Icon icon="lucide:door-open" className="w-4 h-4 text-[var(--ll-marker)]" />
            </div>
            <div className="font-hand text-lg font-bold text-[var(--ll-ink)] leading-tight">
              {actuators.entranceGate.position.replace('_', ' ')}
            </div>
            <div className="text-[11px] text-[var(--ll-ink-muted)]">
              Angle: {actuators.entranceGate.angle}°
            </div>
          </Link>
        );
      case 'syrup':
        return (
          <Link
            to="/controls"
            className="w-full h-full p-3.5 flex flex-col justify-center gap-1 ll-btn"
          >
            <div className="flex items-center justify-between text-[var(--ll-ink-muted)] text-xs">
              <span>Sugar Syrup</span>
              <Icon icon="lucide:beaker" className="w-4 h-4 text-[var(--ll-marker)]" />
            </div>
            <div className="font-hand text-lg font-bold text-[var(--ll-ink)] leading-tight">
              {actuators.syrupDispenser.isDispensing ? 'Dispensing' : 'Standby'}
            </div>
            <div className="text-[11px] text-[var(--ll-ink-muted)]">
              Auto-Feed: {actuators.syrupDispenser.mode === 'AUTO' ? 'ON' : 'OFF'}
            </div>
          </Link>
        );
      case 'charts':
        return (
          <Link
            to="/charts"
            className="w-full h-full p-3.5 flex flex-col justify-center gap-1 ll-btn"
          >
            <div className="flex items-center justify-between text-[var(--ll-ink-muted)] text-xs">
              <span>24h Trends</span>
              <Icon icon="lucide:trending-up" className="w-4 h-4 text-[var(--ll-marker)]" />
            </div>
            <div className="font-hand text-lg font-bold text-[var(--ll-ink)] leading-tight">
              View Charts
            </div>
            <div className="text-[11px] text-[var(--ll-ink-muted)]">Weight &amp; Climate</div>
          </Link>
        );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-script text-2xl sm:text-[1.7rem] font-bold text-[var(--ll-ink)] leading-none">
          Hive Overview
        </h1>
        <span className="relative isolate px-3 py-1 bg-[var(--ll-sticky-yellow)] text-xs font-semibold text-[var(--ll-ink)]">
          <InkFrame seed={12} strokeWidth={1.3} className="text-[var(--ll-ink)]" />
          Live GPS &amp; Telemetry
        </span>
      </div>

      <DashboardEditorBar
        isEditing={isEditing}
        isDirty={isDirty}
        isSaving={isSaving}
        saveMessage={saveMessage}
        selectedWidgetId={selectedWidgetId}
        styles={config.styles}
        onToggleEdit={() => {
          setIsEditing((prev) => {
            const next = !prev;
            if (!next) setSelectedWidgetId(null);
            return next;
          });
        }}
        onSave={saveLayout}
        onReset={resetLayout}
        onUpdateStyle={updateWidgetStyle}
        onRestoreWidget={toggleWidgetVisibility}
      />

      <AlertBanner alerts={alerts} onDismiss={onDismissAlert} />

      {!telemetry && (
        <div className="relative isolate ll-paper p-8 flex flex-col items-center justify-center text-center gap-2.5">
          <InkFrame seed={19} strokeWidth={1.7} doublePass className="text-[var(--ll-ink)]" />
          <Icon icon="lucide:radio" className="w-7 h-7 text-[var(--ll-marker)]" />
          <h2 className="font-hand text-xl font-bold text-[var(--ll-ink)]">No Sensor Data Yet</h2>
          <p className="text-xs text-[var(--ll-ink-muted)] max-w-md">
            Waiting for live sensor telemetry readings from Firebase.
          </p>
        </div>
      )}

      <div
        ref={containerRef as React.RefObject<HTMLDivElement>}
        className="w-full"
        onClick={() => isEditing && setSelectedWidgetId(null)}
      >
        {mounted && visibleWidgetIds.length > 0 && (
          <ResponsiveGridLayout
            width={width}
            breakpoints={{ lg: 900, md: 600, sm: 0 }}
            cols={{ lg: 12, md: 8, sm: 4 }}
            rowHeight={78}
            margin={[14, 14]}
            containerPadding={[0, 0]}
            layouts={config.layouts}
            dragConfig={{ enabled: isEditing, handle: '.ag-drag-handle' }}
            resizeConfig={{ enabled: isEditing }}
            onLayoutChange={(_current, allLayouts) => {
              if (isEditing) {
                updateLayouts(allLayouts as typeof config.layouts);
              }
            }}
          >
            {visibleWidgetIds.map((id) => (
              <div key={id}>
                <WidgetShell
                  meta={OVERVIEW_WIDGETS[id]}
                  styleConfig={config.styles[id]}
                  isEditing={isEditing}
                  isSelected={selectedWidgetId === id}
                  onSelect={() => setSelectedWidgetId(id)}
                  onHide={() => {
                    if (selectedWidgetId === id) setSelectedWidgetId(null);
                    toggleWidgetVisibility(id);
                  }}
                >
                  {renderWidget(id)}
                </WidgetShell>
              </div>
            ))}
          </ResponsiveGridLayout>
        )}
      </div>
    </div>
  );
};
