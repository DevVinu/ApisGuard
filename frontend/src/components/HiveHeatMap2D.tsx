// Renders live 3-level DS18B20 vertical thermal profile, 2D heat matrix, and custom Heat Map thresholds.
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import type { HistoricalPoint, HiveSettings, ThermalProbes } from '../types/telemetry';
import { InkFrame } from './InkFrame';

interface HiveHeatMap2DProps {
  currentProbes: ThermalProbes;
  history: HistoricalPoint[];
  settings: HiveSettings;
  onSaveSettings: (next: Partial<HiveSettings>) => Promise<boolean>;
}

function getThermalColor(tempC: number, s: HiveSettings): string {
  const coolCut = s.heatMapMinTemp;
  const idealLow = s.heatMapIdealLowTemp;
  const idealHigh = s.heatMapIdealHighTemp;
  const hotCut = s.heatMapHotTemp;
  const midWarm = (coolCut + idealLow) / 2;

  if (tempC < coolCut) return '#0284c7';
  if (tempC < midWarm) return '#0d9488';
  if (tempC < idealLow) return '#10b981';
  if (tempC <= idealHigh) return '#f59e0b';
  if (tempC <= hotCut) return '#f97316';
  return '#ef4444';
}

function getZoneLabel(tempC: number, s: HiveSettings): string {
  if (tempC > s.heatMapHotTemp) return 'Hot';
  if (tempC > s.heatMapIdealHighTemp) return 'Warm High';
  if (tempC >= s.heatMapIdealLowTemp) return 'Ideal Brood';
  if (tempC >= s.heatMapMinTemp) return 'Warm';
  return 'Cool';
}

export const HiveHeatMap2D: React.FC<HiveHeatMap2DProps> = ({
  currentProbes,
  history,
  settings,
  onSaveSettings,
}) => {
  const [selectedCell, setSelectedCell] = useState<{
    label: string;
    level: string;
    temp: number;
  } | null>(null);
  const [editingThresholds, setEditingThresholds] = useState(false);
  const [coolDraft, setCoolDraft] = useState(String(settings.heatMapMinTemp));
  const [idealLowDraft, setIdealLowDraft] = useState(String(settings.heatMapIdealLowTemp));
  const [idealHighDraft, setIdealHighDraft] = useState(String(settings.heatMapIdealHighTemp));
  const [hotDraft, setHotDraft] = useState(String(settings.heatMapHotTemp));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!editingThresholds) {
      setCoolDraft(String(settings.heatMapMinTemp));
      setIdealLowDraft(String(settings.heatMapIdealLowTemp));
      setIdealHighDraft(String(settings.heatMapIdealHighTemp));
      setHotDraft(String(settings.heatMapHotTemp));
    }
  }, [
    settings.heatMapMinTemp,
    settings.heatMapIdealLowTemp,
    settings.heatMapIdealHighTemp,
    settings.heatMapHotTemp,
    editingThresholds,
  ]);

  const handleSaveHeatMap = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedMsg(null);

    const parseOr = (raw: string, fallback: number) => {
      const n = Number.parseFloat(raw);
      return Number.isFinite(n) ? n : fallback;
    };

    const nextCool = parseOr(coolDraft, settings.heatMapMinTemp);
    const nextIdealLow = parseOr(idealLowDraft, settings.heatMapIdealLowTemp);
    const nextIdealHigh = parseOr(idealHighDraft, settings.heatMapIdealHighTemp);
    const nextHot = parseOr(hotDraft, settings.heatMapHotTemp);

    if (!(nextCool < nextIdealLow && nextIdealLow < nextIdealHigh && nextIdealHigh < nextHot)) {
      setErrorMsg('Must be in order: Cool < Ideal Low < Ideal High < Hot');
      return;
    }

    const ok = await onSaveSettings({
      heatMapMinTemp: nextCool,
      heatMapIdealLowTemp: nextIdealLow,
      heatMapIdealHighTemp: nextIdealHigh,
      heatMapHotTemp: nextHot,
    });
    if (ok) {
      setSavedMsg('Heat map thresholds saved!');
      setEditingThresholds(false);
      window.setTimeout(() => setSavedMsg(null), 2500);
    } else {
      setErrorMsg('Failed to save thresholds');
    }
  };

  const levels: Array<{
    key: 'tempTop' | 'tempMiddle' | 'tempBottom';
    name: string;
    position: string;
    liveTemp: number;
  }> = [
    { key: 'tempTop', name: 'Top', position: 'Honey Super / Roof', liveTemp: currentProbes.top },
    {
      key: 'tempMiddle',
      name: 'Middle',
      position: 'Brood Core',
      liveTemp: currentProbes.middle,
    },
    {
      key: 'tempBottom',
      name: 'Bottom',
      position: 'Entrance / Floor',
      liveTemp: currentProbes.bottom,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Live 2D Vertical Hive Thermal Cross-Section */}
      <div className="rounded-lg bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-hand text-sm font-bold text-[var(--ll-ink)]">
            Live 3-Level Vertical Profile
          </span>
          <div className="flex items-center gap-2.5">
            <span className="text-[var(--ll-ink-muted)]">
              Gradient: {(currentProbes.top - currentProbes.bottom).toFixed(1)} °C spread
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingThresholds((v) => !v);
                setErrorMsg(null);
              }}
              className="relative isolate inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--ll-hi)]/70 text-[var(--ll-ink)] text-[11px] font-semibold ll-btn"
            >
              <InkFrame seed={451} strokeWidth={1.2} className="text-[var(--ll-ink)]" />
              <Icon icon="lucide:sliders-horizontal" className="w-3 h-3" />
              {editingThresholds ? 'Close Thresholds' : 'Edit Heat Thresholds'}
            </button>
          </div>
        </div>

        {savedMsg && (
          <div className="text-[11px] font-semibold text-[var(--ll-green)]">{savedMsg}</div>
        )}

        {editingThresholds && (
          <form
            onSubmit={handleSaveHeatMap}
            className="p-3 rounded-lg bg-[var(--ll-paper)] border border-dashed border-[var(--ll-marker)] space-y-2.5 text-xs"
          >
            <div className="font-semibold text-[var(--ll-ink)]">
              Custom 2D Heat Map Zone Thresholds (°C)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="space-y-0.5">
                <span className="text-[10px] text-[var(--ll-ink-muted)]">Cool Below (°C)</span>
                <input
                  type="number"
                  step="0.1"
                  value={coolDraft}
                  onChange={(e) => setCoolDraft(e.target.value)}
                  className="w-full px-2 py-1 rounded bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] text-[var(--ll-ink-muted)]">Ideal Low (°C)</span>
                <input
                  type="number"
                  step="0.1"
                  value={idealLowDraft}
                  onChange={(e) => setIdealLowDraft(e.target.value)}
                  className="w-full px-2 py-1 rounded bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] text-[var(--ll-ink-muted)]">Ideal High (°C)</span>
                <input
                  type="number"
                  step="0.1"
                  value={idealHighDraft}
                  onChange={(e) => setIdealHighDraft(e.target.value)}
                  className="w-full px-2 py-1 rounded bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] text-[var(--ll-ink-muted)]">Hot Above (°C)</span>
                <input
                  type="number"
                  step="0.1"
                  value={hotDraft}
                  onChange={(e) => setHotDraft(e.target.value)}
                  className="w-full px-2 py-1 rounded bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-xs text-[var(--ll-ink)]"
                />
              </label>
            </div>
            {errorMsg && (
              <div className="text-[11px] font-semibold text-[var(--ll-red)]">{errorMsg}</div>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                className="relative isolate px-3 py-1 bg-[var(--ll-sticky-green)] text-[var(--ll-green)] text-xs font-bold ll-btn"
              >
                <InkFrame seed={452} strokeWidth={1.2} className="text-[var(--ll-green)]" />
                Save Heat Map Thresholds
              </button>
            </div>
          </form>
        )}

        <div
          className="rounded-lg overflow-hidden border border-[var(--ll-pencil-mark)]"
          style={{
            background: `linear-gradient(180deg, ${getThermalColor(currentProbes.top, settings)}33 0%, ${getThermalColor(
              currentProbes.middle,
              settings
            )}38 50%, ${getThermalColor(currentProbes.bottom, settings)}33 100%)`,
          }}
        >
          {levels.map((lvl, index) => {
            const color = getThermalColor(lvl.liveTemp, settings);
            return (
              <div
                key={lvl.key}
                className={`flex items-center justify-between px-3.5 py-2.5 ${
                  index < levels.length - 1 ? 'border-b border-[var(--ll-pencil-mark)]/40' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <div>
                    <div className="text-xs font-bold text-[var(--ll-ink)]">{lvl.name} Probe</div>
                    <div className="text-[11px] text-[var(--ll-ink-muted)]">{lvl.position}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-bold text-[var(--ll-ink)]">
                    {lvl.liveTemp.toFixed(1)} °C
                  </div>
                  <div className="text-[11px] font-semibold" style={{ color }}>
                    {getZoneLabel(lvl.liveTemp, settings)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 24-Hour 2D Heat Map Matrix (3 Levels x Time) */}
      <div className="rounded-lg bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-hand text-sm font-bold text-[var(--ll-ink)]">
            24-Hour 2D Heat Map (Top / Mid / Bot)
          </span>
          <span className="text-[11px] text-[var(--ll-ink-muted)]">
            {selectedCell
              ? `${selectedCell.level} @ ${selectedCell.label}: ${selectedCell.temp.toFixed(1)} °C`
              : 'Tap or hover any cell for exact reading'}
          </span>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <div className="min-w-[440px] space-y-1.5">
            {levels.map((lvl) => (
              <div key={lvl.key} className="grid grid-cols-[56px_1fr] items-center gap-2">
                <span className="text-[11px] font-semibold text-[var(--ll-ink-muted)]">
                  {lvl.name}
                </span>
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(1, history.length)}, minmax(0, 1fr))`,
                  }}
                >
                  {history.map((point) => {
                    const tempVal = point[lvl.key];
                    const bg = getThermalColor(tempVal, settings);
                    return (
                      <button
                        key={`${lvl.key}-${point.recordedAt}`}
                        type="button"
                        onMouseEnter={() =>
                          setSelectedCell({ label: point.label, level: lvl.name, temp: tempVal })
                        }
                        onClick={() =>
                          setSelectedCell({ label: point.label, level: lvl.name, temp: tempVal })
                        }
                        title={`${lvl.name} (${point.label}): ${tempVal.toFixed(1)} °C`}
                        className="h-6 rounded-[4px] transition-transform hover:scale-110 focus:outline-none focus:ring-1 focus:ring-white"
                        style={{ backgroundColor: bg }}
                      />
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Time Axis Labels */}
            <div className="grid grid-cols-[56px_1fr] items-center gap-2 pt-1">
              <span />
              <div className="flex justify-between text-[10px] text-zinc-500">
                <span>{history[0]?.label ?? ''}</span>
                <span>{history[Math.floor(history.length / 2)]?.label ?? ''}</span>
                <span>{history[history.length - 1]?.label ?? ''}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Thermal Scale Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-zinc-500">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0284c7]" /> &lt;{settings.heatMapMinTemp.toFixed(1)}°C (Cool)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10b981]" /> {settings.heatMapMinTemp.toFixed(1)}–{settings.heatMapIdealLowTemp.toFixed(1)}°C
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#f59e0b]" /> {settings.heatMapIdealLowTemp.toFixed(1)}–{settings.heatMapIdealHighTemp.toFixed(1)}°C (Ideal)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#ef4444]" /> &gt;{settings.heatMapHotTemp.toFixed(1)}°C (Hot)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
