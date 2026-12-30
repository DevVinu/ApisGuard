// Extracted Settings & Thresholds popover with Escape-key closing, push alert toggle, and validation.
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import type { ThemeMode } from '../hooks/useTheme';
import type { AuthUser, HiveSettings } from '../types/telemetry';
import {
  getNotificationPermission,
  requestNotificationPermission,
} from '../utils/notifications';
import { validateThresholds } from '../utils/validation';
import { InkFrame } from './InkFrame';

interface SettingsPanelProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  user: AuthUser;
  onLogout: () => void;
  settings: HiveSettings;
  onSaveSettings: (next: Partial<HiveSettings>) => Promise<boolean>;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  theme,
  onChangeTheme,
  user,
  onLogout,
  settings,
  onSaveSettings,
  onClose,
}) => {
  const [maxTemp, setMaxTemp] = useState(String(settings.maxTempThreshold));
  const [minTemp, setMinTemp] = useState(String(settings.minTempThreshold));
  const [maxHumidity, setMaxHumidity] = useState(String(settings.maxHumidityThreshold));
  const [minHumidity, setMinHumidity] = useState(String(settings.minHumidityThreshold));
  const [hmCool, setHmCool] = useState(String(settings.heatMapMinTemp));
  const [hmIdealLow, setHmIdealLow] = useState(String(settings.heatMapIdealLowTemp));
  const [hmIdealHigh, setHmIdealHigh] = useState(String(settings.heatMapIdealHighTemp));
  const [hmHot, setHmHot] = useState(String(settings.heatMapHotTemp));
  const [rapidLoss, setRapidLoss] = useState(String(settings.rapidWeightLossKg));
  const [harvestKg, setHarvestKg] = useState(String(settings.harvestWeightKg));
  const [minBees, setMinBees] = useState(String(settings.minBeeTraffic));
  const [fenceRadius, setFenceRadius] = useState(String(settings.geofenceRadiusMeters));
  const [tamperTilt, setTamperTilt] = useState(String(settings.tamperTiltDeg));
  const [fallTilt, setFallTilt] = useState(String(settings.fallTiltDeg));
  const [lowBattery, setLowBattery] = useState(String(settings.lowBatteryPct));
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState(() => getNotificationPermission());

  useEffect(() => {
    setMaxTemp(String(settings.maxTempThreshold));
    setMinTemp(String(settings.minTempThreshold));
    setMaxHumidity(String(settings.maxHumidityThreshold));
    setMinHumidity(String(settings.minHumidityThreshold));
    setHmCool(String(settings.heatMapMinTemp));
    setHmIdealLow(String(settings.heatMapIdealLowTemp));
    setHmIdealHigh(String(settings.heatMapIdealHighTemp));
    setHmHot(String(settings.heatMapHotTemp));
    setRapidLoss(String(settings.rapidWeightLossKg));
    setHarvestKg(String(settings.harvestWeightKg));
    setMinBees(String(settings.minBeeTraffic));
    setFenceRadius(String(settings.geofenceRadiusMeters));
    setTamperTilt(String(settings.tamperTiltDeg));
    setFallTilt(String(settings.fallTiltDeg));
    setLowBattery(String(settings.lowBatteryPct));
  }, [settings]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleEnableNotifications = async () => {
    const perm = await requestNotificationPermission();
    setNotifPermission(perm);
  };

  const handleSaveThresholds = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    setSaveError(null);

    const parseOr = (raw: string, fallback: number) => {
      const n = Number.parseFloat(raw);
      return Number.isFinite(n) ? n : fallback;
    };

    const nextMax = parseOr(maxTemp, settings.maxTempThreshold);
    const nextMin = parseOr(minTemp, settings.minTempThreshold);
    const nextMaxHum = parseOr(maxHumidity, settings.maxHumidityThreshold);
    const nextMinHum = parseOr(minHumidity, settings.minHumidityThreshold);
    const nextHmCool = parseOr(hmCool, settings.heatMapMinTemp);
    const nextHmIdealLow = parseOr(hmIdealLow, settings.heatMapIdealLowTemp);
    const nextHmIdealHigh = parseOr(hmIdealHigh, settings.heatMapIdealHighTemp);
    const nextHmHot = parseOr(hmHot, settings.heatMapHotTemp);
    const nextTamper = parseOr(tamperTilt, settings.tamperTiltDeg);
    const nextFall = parseOr(fallTilt, settings.fallTiltDeg);
    const nextFence = parseOr(fenceRadius, settings.geofenceRadiusMeters);
    const nextBattery = parseOr(lowBattery, settings.lowBatteryPct);

    const validationErr = validateThresholds({
      minTemp: nextMin,
      maxTemp: nextMax,
      minHumidity: nextMinHum,
      maxHumidity: nextMaxHum,
      heatMapMinTemp: nextHmCool,
      heatMapIdealLowTemp: nextHmIdealLow,
      heatMapIdealHighTemp: nextHmIdealHigh,
      heatMapHotTemp: nextHmHot,
      tamperTiltDeg: nextTamper,
      fallTiltDeg: nextFall,
      geofenceRadiusMeters: nextFence,
      lowBatteryPct: nextBattery,
    });

    if (validationErr) {
      setSaveError(validationErr);
      return;
    }

    const ok = await onSaveSettings({
      maxTempThreshold: nextMax,
      minTempThreshold: nextMin,
      maxHumidityThreshold: nextMaxHum,
      minHumidityThreshold: nextMinHum,
      heatMapMinTemp: nextHmCool,
      heatMapIdealLowTemp: nextHmIdealLow,
      heatMapIdealHighTemp: nextHmIdealHigh,
      heatMapHotTemp: nextHmHot,
      rapidWeightLossKg: parseOr(rapidLoss, settings.rapidWeightLossKg),
      harvestWeightKg: parseOr(harvestKg, settings.harvestWeightKg),
      minBeeTraffic: parseOr(minBees, settings.minBeeTraffic),
      geofenceRadiusMeters: nextFence,
      tamperTiltDeg: nextTamper,
      fallTiltDeg: nextFall,
      lowBatteryPct: nextBattery,
    });

    if (ok) {
      setSavedNotice('All thresholds saved!');
      window.setTimeout(() => setSavedNotice(null), 2500);
    } else {
      setSaveError('Save failed');
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Settings and Thresholds"
      className="absolute right-0 mt-2 w-72 sm:w-80 max-h-[82vh] overflow-y-auto ll-slip p-3.5 space-y-3 z-50"
    >
      <InkFrame seed={105} strokeWidth={1.7} doublePass className="text-[var(--ll-ink)]" />
      <div className="flex items-center justify-between border-b border-dashed border-[var(--ll-pencil-mark)] pb-2">
        <span className="font-hand text-base font-bold text-[var(--ll-ink)] flex items-center gap-1.5">
          <Icon icon="lucide:settings" className="w-3.5 h-3.5 text-[var(--ll-marker)]" />
          Settings &amp; Thresholds
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]"
          aria-label="Close settings"
        >
          <Icon icon="lucide:x" className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Theme Switcher */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium text-[var(--ll-ink-muted)]">Paper Theme</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            className={`relative isolate flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold ll-btn ${
              theme === 'dark'
                ? 'bg-[var(--ll-hi)]/70 text-[var(--ll-ink)]'
                : 'bg-[var(--ll-paper)] text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]'
            }`}
          >
            <InkFrame seed={106} strokeWidth={1.4} className="text-[var(--ll-ink)]" />
            <Icon icon="lucide:moon" className="w-3.5 h-3.5" />
            Dark
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            className={`relative isolate flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold ll-btn ${
              theme === 'light'
                ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                : 'bg-[var(--ll-paper)] text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]'
            }`}
          >
            <InkFrame seed={107} strokeWidth={1.4} className="text-[var(--ll-ink)]" />
            <Icon icon="lucide:sun" className="w-3.5 h-3.5" />
            Light
          </button>
        </div>
      </div>

      {/* Critical Alert Notifications */}
      {notifPermission !== 'unsupported' && (
        <div className="pt-2 border-t border-dashed border-[var(--ll-pencil-mark)] flex items-center justify-between gap-2 text-xs">
          <span className="text-[11px] font-medium text-[var(--ll-ink-muted)]">
            Critical Push Alerts
          </span>
          {notifPermission === 'granted' ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ll-green)]">
              <Icon icon="lucide:bell-check" className="w-3.5 h-3.5" />
              Enabled
            </span>
          ) : (
            <button
              type="button"
              onClick={handleEnableNotifications}
              className="px-2 py-1 rounded bg-[var(--ll-hi)] text-[var(--ll-ink)] text-[11px] font-semibold border border-[var(--ll-pencil-mark)]"
            >
              {notifPermission === 'denied' ? 'Blocked' : 'Enable'}
            </button>
          )}
        </div>
      )}

      {/* Custom Thresholds Form */}
      <form
        onSubmit={handleSaveThresholds}
        className="pt-2 border-t border-dashed border-[var(--ll-pencil-mark)] space-y-2 text-xs"
      >
        <div className="text-[11px] font-medium text-[var(--ll-ink-muted)]">
          Alert &amp; Sensor Thresholds
        </div>

        <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--ll-ink-soft)] pt-0.5">
          Climate (DHT22)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Min Temp (°C)</span>
            <input type="number" step="0.5" value={minTemp} onChange={(e) => setMinTemp(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Max Temp (°C)</span>
            <input type="number" step="0.5" value={maxTemp} onChange={(e) => setMaxTemp(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Min Humidity (%)</span>
            <input type="number" step="1" value={minHumidity} onChange={(e) => setMinHumidity(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Max Humidity (%)</span>
            <input type="number" step="1" value={maxHumidity} onChange={(e) => setMaxHumidity(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
        </div>

        <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--ll-ink-soft)] pt-1">
          2D Heat Map (Probes)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Cool &lt; (°C)</span>
            <input type="number" step="0.1" value={hmCool} onChange={(e) => setHmCool(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Ideal Low (°C)</span>
            <input type="number" step="0.1" value={hmIdealLow} onChange={(e) => setHmIdealLow(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Ideal High (°C)</span>
            <input type="number" step="0.1" value={hmIdealHigh} onChange={(e) => setHmIdealHigh(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Hot &gt; (°C)</span>
            <input type="number" step="0.1" value={hmHot} onChange={(e) => setHmHot(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
        </div>

        <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--ll-ink-soft)] pt-1">
          Weight &amp; Bee Traffic
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Weight Drop (kg)</span>
            <input type="number" step="0.05" value={rapidLoss} onChange={(e) => setRapidLoss(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Harvest Goal (kg)</span>
            <input type="number" step="0.1" value={harvestKg} onChange={(e) => setHarvestKg(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="col-span-2 space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">
              Bee Traffic Target (total flights)
            </span>
            <input type="number" step="5" min="0" value={minBees} onChange={(e) => setMinBees(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
        </div>

        <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--ll-ink-soft)] pt-1">
          Security, GPS &amp; Battery
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Tamper Tilt (°)</span>
            <input type="number" step="1" value={tamperTilt} onChange={(e) => setTamperTilt(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Fall Tilt (°)</span>
            <input type="number" step="1" value={fallTilt} onChange={(e) => setFallTilt(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Geofence (m)</span>
            <input type="number" step="5" value={fenceRadius} onChange={(e) => setFenceRadius(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
          <label className="space-y-0.5">
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Low Battery (%)</span>
            <input type="number" step="1" value={lowBattery} onChange={(e) => setLowBattery(e.target.value)} className="w-full px-2 py-1 rounded bg-[var(--ll-paper)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]" />
          </label>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          {saveError ? (
            <span className="text-[11px] font-semibold text-[var(--ll-red)]">{saveError}</span>
          ) : savedNotice ? (
            <span className="text-[11px] font-semibold text-[var(--ll-green)]">{savedNotice}</span>
          ) : (
            <span className="text-[10px] text-[var(--ll-ink-muted)]">Syncs live with Firebase</span>
          )}
          <button
            type="submit"
            className="relative isolate px-3 py-1 bg-[var(--ll-sticky-green)] text-[var(--ll-green)] text-xs font-bold ll-btn"
          >
            <InkFrame seed={108} strokeWidth={1.2} className="text-[var(--ll-green)]" />
            Save
          </button>
        </div>
      </form>

      {/* Account Info & Logout */}
      <div className="pt-2 border-t border-dashed border-[var(--ll-pencil-mark)] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[var(--ll-ink)] truncate">{user.name}</div>
          <div className="text-[10px] text-[var(--ll-ink-muted)] truncate">{user.email}</div>
        </div>
        <button
          type="button"
          onClick={() => {
            onClose();
            onLogout();
          }}
          className="relative isolate inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--ll-sticky-pink)] text-[var(--ll-red)] text-xs font-bold ll-btn shrink-0"
        >
          <InkFrame seed={109} strokeWidth={1.2} className="text-[var(--ll-red)]" />
          <Icon icon="lucide:log-out" className="w-3 h-3" />
          Log Out
        </button>
      </div>
    </div>
  );
};
